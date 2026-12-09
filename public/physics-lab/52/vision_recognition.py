import base64
import json
import math
import os
import re
import urllib.error
import urllib.request


SUPPORTED_COMPONENT_TYPES = {
    'battery',
    'ac_source',
    'switch',
    'resistor',
    'potentiometer',
    'bulb',
    'motor',
    'voltmeter',
    'ammeter',
    'capacitor',
    'diode',
    'inductor',
}

TOPOLOGY_STATES = {'reliable', 'review_needed', 'unreliable'}
COMPONENT_DEFAULTS = {
    'resistor': {'value': 10, 'unit': 'Ω', 'rotation': 0},
    'potentiometer': {'value': 100, 'unit': 'Ω', 'percent': 0.5, 'currentRes': 50, 'connectionMode': 'rheostat', 'fixedPin': 0, 'rotation': 0},
    'battery': {'value': 3, 'unit': 'V', 'resistance': 0.5, 'rotation': 0},
    'ac_source': {'value': 10, 'unit': 'V', 'freq': 50, 'rotation': 0},
    'bulb': {'value': 0, 'unit': '', 'ratedV': 3, 'ratedP': 1.8, 'rotation': 0},
    'switch': {'value': 0, 'unit': '', 'isOpen': True, 'rotation': 0},
    'capacitor': {'value': 100, 'unit': 'uF', 'rotation': 0},
    'inductor': {'value': 50, 'unit': 'mH', 'resistance': 1, 'rotation': 0},
    'motor': {'value': 0, 'unit': 'W', 'ratedV': 3, 'ratedP': 1, 'rotation': 0},
    'voltmeter': {'value': 0, 'unit': 'V', 'internalResistance': 1000000, 'rotation': 0},
    'ammeter': {'value': 0, 'unit': 'A', 'internalResistance': 0.01, 'rotation': 0},
    'diode': {'value': 0, 'unit': '', 'rotation': 0},
}
EXPECTED_UNITS = {
    'resistor': 'Ω',
    'potentiometer': 'Ω',
    'battery': 'V',
    'ac_source': 'V',
    'capacitor': 'uF',
    'inductor': 'mH',
    'motor': 'W',
    'voltmeter': 'V',
    'ammeter': 'A',
}


class RecognitionError(Exception):
    pass


def default_rules():
    return {
        'snapToGrid': 20,
        'normalizeRotationToRightAngles': True,
        'mergeNearbyPinsPx': 12,
        'meterDefaults': {
            'voltmeterInternalResistance': 1000000,
            'ammeterInternalResistance': 0.01,
        },
        'batteryPolarityHeuristics': True,
        'seriesMeterPlacementStrict': False,
    }


def _deep_merge(base, override):
    result = json.loads(json.dumps(base))
    if not isinstance(override, dict):
        return result
    for key, value in override.items():
        if isinstance(value, dict) and isinstance(result.get(key), dict):
            result[key] = _deep_merge(result[key], value)
        else:
            result[key] = value
    return result


def normalize_rules(rules=None):
    merged = _deep_merge(default_rules(), rules or {})
    merged['snapToGrid'] = max(1, int(_number(merged.get('snapToGrid'), 20)))
    merged['mergeNearbyPinsPx'] = max(0, float(_number(merged.get('mergeNearbyPinsPx'), 12)))
    merged['normalizeRotationToRightAngles'] = bool(merged.get('normalizeRotationToRightAngles', True))
    merged['batteryPolarityHeuristics'] = bool(merged.get('batteryPolarityHeuristics', True))
    merged['seriesMeterPlacementStrict'] = bool(merged.get('seriesMeterPlacementStrict', False))
    meter = merged.get('meterDefaults') or {}
    merged['meterDefaults'] = {
        'voltmeterInternalResistance': float(_number(meter.get('voltmeterInternalResistance'), 1000000)),
        'ammeterInternalResistance': float(_number(meter.get('ammeterInternalResistance'), 0.01)),
    }
    return merged


def default_component_props(component_type, rules=None):
    props = json.loads(json.dumps(COMPONENT_DEFAULTS.get(component_type, {'value': 0, 'unit': '', 'rotation': 0})))
    rules = rules or default_rules()
    if component_type == 'voltmeter':
        props['internalResistance'] = rules['meterDefaults']['voltmeterInternalResistance']
    if component_type == 'ammeter':
        props['internalResistance'] = rules['meterDefaults']['ammeterInternalResistance']
    return props


def build_vision_prompt(rules=None):
    rules = normalize_rules(rules)
    schema = {
        'version': 'circuit-recognition-v1',
        'source': 'vision-ai',
        'topologyStatus': 'reliable',
        'warnings': [],
        'scene': {
            'experimentMode': 'standard',
            'components': [
                {'id': 'comp_1', 'type': 'battery', 'x': 200, 'y': 200, 'properties': {'value': 3, 'unit': 'V', 'rotation': 0}}
            ],
            'wires': [
                {'id': 'wire_1', 'points': [160, 200, 240, 200]}
            ],
            'nextId': 3
        },
        'rules': rules,
        'debug': {'rawModelJson': {}, 'repairActions': []}
    }
    component_schema = {
        'id': 'comp_1',
        'type': 'battery',
        'x': 200,
        'y': 200,
        'properties': {'value': 3, 'unit': 'V', 'rotation': 0}
    }
    wire_schema = {
        'id': 'wire_1',
        'points': [160, 200, 240, 200]
    }
    return (
        'You are a strict circuit-diagram extraction engine for a high-school physics simulator.\n'
        'Your task is to convert one circuit image into a single JSON object that can be loaded directly by the simulator.\n'
        'Return JSON only. Do not include markdown fences, comments, analysis, apologies, or any text before or after the JSON object.\n'
        'If uncertain, prefer omitting a component or wire and adding a warning instead of guessing.\n'
        'Recognize only these component types: '
        + ', '.join(sorted(SUPPORTED_COMPONENT_TYPES))
        + '.\n'
        'Top-level output must follow this exact shape: '
        + json.dumps(schema, ensure_ascii=False)
        + '\n'
        'Hard rules:\n'
        '1. The entire response must be one valid JSON object.\n'
        '2. Do not use any component type outside the allowed list.\n'
        '3. Each component must match this shape exactly: '
        + json.dumps(component_schema, ensure_ascii=False)
        + '\n'
        '4. Each wire must match this shape exactly: '
        + json.dumps(wire_schema, ensure_ascii=False)
        + '\n'
        '5. wires[].points must contain exactly four numbers: [x1, y1, x2, y2]. Do not output polyline paths, labels, or nested points.\n'
        '6. Use integer-like scene coordinates suitable for a 2D simulator canvas. Prefer orthogonal placement and straight wires.\n'
        '7. Use experimentMode="standard".\n'
        '8. Use source="vision-ai" and version="circuit-recognition-v1".\n'
        '9. Set debug.rawModelJson to {} and debug.repairActions to [].\n'
        '10. Do not describe the image, do not explain reasoning, do not mention confidence scores.\n'
        'Recognition policy:\n'
        '- Only output components and wires that are visually supported by the image.\n'
        '- Do not invent hidden or implied components.\n'
        '- Do not close open circuits unless the closing wire is visible.\n'
        '- If a wire/component is ambiguous, omit it and add a short warning.\n'
        '- If part of the topology is uncertain but most of the circuit is recognizable, use topologyStatus="review_needed".\n'
        '- If the circuit is too incomplete for reliable reconstruction, use topologyStatus="unreliable".\n'
        '- Only use topologyStatus="reliable" when component identities and main connections are visually clear.\n'
        '- Potentiometer third pin, battery polarity, switch state, and meter placement must follow visible symbols only.\n'
        '- Prefer fewer warnings with precise wording over long explanations.\n'
        'Output discipline:\n'
        '- Keep warnings short, concrete, and in Chinese.\n'
        '- nextId should be greater than every numeric suffix used in components and wires.\n'
        '- Use IDs like comp_1, comp_2, wire_1, wire_2.\n'
        f'Post-processing guidance rules: {json.dumps(rules, ensure_ascii=False)}'
    )


def recognize_circuit_image(image_bytes, mime_type='image/png', filename='upload.png', rules=None):
    rules = normalize_rules(rules)
    raw_model_json, upstream_debug = call_vision_model(image_bytes, mime_type=mime_type, filename=filename, rules=rules)
    normalized = normalize_recognized_scene(raw_model_json, rules=rules)
    normalized['debug']['upstream'] = upstream_debug
    return normalized


def call_vision_model(image_bytes, mime_type='image/png', filename='upload.png', rules=None):
    base_url = (os.getenv('VISION_API_BASE_URL') or '').strip()
    api_key = (os.getenv('VISION_API_KEY') or '').strip()
    model = (os.getenv('VISION_MODEL') or 'Qwen/Qwen3-VL-32B-Instruct').strip()
    timeout_ms = int(os.getenv('VISION_TIMEOUT_MS') or '45000')

    if not base_url:
        raise RecognitionError('未配置 VISION_API_BASE_URL，无法调用视觉识别模型。')
    if not api_key:
        raise RecognitionError('未配置 VISION_API_KEY，无法调用视觉识别模型。')

    prompt = build_vision_prompt(rules)
    data_url = f'data:{mime_type};base64,{base64.b64encode(image_bytes).decode("ascii")}'
    payload = {
        'model': model,
        'temperature': 0,
        'response_format': {'type': 'json_object'},
        'messages': [
            {'role': 'system', 'content': prompt},
            {
                'role': 'user',
                'content': [
                    {'type': 'text', 'text': '识别这张电路图并输出符合要求的 JSON。'},
                    {'type': 'image_url', 'image_url': {'url': data_url}},
                ],
            },
        ],
    }

    request = urllib.request.Request(
        _join_url(base_url, '/chat/completions'),
        data=json.dumps(payload).encode('utf-8'),
        headers={
            'Authorization': f'Bearer {api_key}',
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-Client-Filename': filename,
        },
        method='POST',
    )

    try:
        with urllib.request.urlopen(request, timeout=max(1, timeout_ms / 1000)) as response:
            upstream_payload = json.loads(response.read().decode('utf-8'))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode('utf-8', errors='replace')
        raise RecognitionError(f'视觉模型接口返回 HTTP {exc.code}：{detail[:300]}')
    except urllib.error.URLError as exc:
        raise RecognitionError(f'无法连接视觉模型接口：{exc.reason}')
    except json.JSONDecodeError as exc:
        raise RecognitionError(f'视觉模型接口返回了非 JSON 响应：{exc}')

    content_text = _extract_content_text(upstream_payload)
    if not content_text:
        raise RecognitionError('视觉模型未返回可解析的文本内容。')

    model_json = _extract_json_object(content_text)
    if not isinstance(model_json, dict):
        raise RecognitionError('视觉模型未返回合法的 JSON 对象。')

    return model_json, {
        'baseUrl': base_url,
        'model': model,
        'filename': filename,
        'responseKeys': sorted(upstream_payload.keys()),
    }


def normalize_recognized_scene(raw_result, rules=None):
    if not isinstance(raw_result, dict):
        raise RecognitionError('模型输出不是 JSON 对象。')

    rules = normalize_rules(rules or raw_result.get('rules'))
    warnings = _string_list(raw_result.get('warnings'))
    repair_actions = []
    topology_status = raw_result.get('topologyStatus')
    if topology_status not in TOPOLOGY_STATES:
        topology_status = 'reliable'
        repair_actions.append('reset_topology_status')

    scene_input = raw_result.get('scene')
    if not isinstance(scene_input, dict):
        if isinstance(raw_result.get('components'), list) or isinstance(raw_result.get('wires'), list):
            scene_input = raw_result
            repair_actions.append('wrap_root_as_scene')
        else:
            raise RecognitionError('模型输出缺少 scene。')

    scene, scene_warnings, scene_repairs = _normalize_scene(scene_input, rules)
    warnings.extend(scene_warnings)
    repair_actions.extend(scene_repairs)

    if not scene['components']:
        warnings.append('未识别到有效元件，无法自动搭建实验平台。')
        topology_status = 'unreliable'
    elif len(scene['components']) > 1 and not scene['wires']:
        warnings.append('识别到了多个元件，但没有可靠导线，建议人工检查连线。')
        topology_status = 'review_needed' if topology_status == 'reliable' else topology_status
    elif warnings and topology_status == 'reliable':
        topology_status = 'review_needed'

    result = {
        'version': 'circuit-recognition-v1',
        'source': 'vision-ai',
        'topologyStatus': topology_status,
        'warnings': _dedupe_strings(warnings),
        'scene': scene,
        'state': scene,
        'rules': rules,
        'debug': {
            'rawModelJson': raw_result,
            'repairActions': repair_actions,
        },
    }
    return result


def _normalize_scene(scene_input, rules):
    warnings = []
    repair_actions = []
    components = []
    wires = []
    input_components = scene_input.get('components')
    input_wires = scene_input.get('wires')

    if not isinstance(input_components, list):
        warnings.append('模型返回的 components 不是数组，已按空列表处理。')
        input_components = []
    if not isinstance(input_wires, list):
        warnings.append('模型返回的 wires 不是数组，已按空列表处理。')
        input_wires = []

    for index, component in enumerate(input_components):
        normalized, component_warnings, component_repairs = _normalize_component(component, index, rules)
        warnings.extend(component_warnings)
        repair_actions.extend(component_repairs)
        if normalized:
            components.append(normalized)

    for index, wire in enumerate(input_wires):
        normalized, wire_warnings, wire_repairs = _normalize_wire(wire, index, rules)
        warnings.extend(wire_warnings)
        repair_actions.extend(wire_repairs)
        if normalized:
            wires.append(normalized)

    component_pins = _build_pin_map(components)
    wires = [_snap_wire_to_pins(wire, component_pins, rules, repair_actions) for wire in wires]

    next_id = _compute_next_id(components, wires, scene_input.get('nextId'))
    experiment_mode = scene_input.get('experimentMode')
    if experiment_mode not in {'standard', 'junior_ideal'}:
        if experiment_mode is not None:
            warnings.append('experimentMode 非法，已回退为 standard。')
            repair_actions.append('reset_experiment_mode')
        experiment_mode = 'standard'

    return {
        'experimentMode': experiment_mode,
        'components': components,
        'wires': wires,
        'nextId': next_id,
    }, warnings, repair_actions


def _normalize_component(component, index, rules):
    warnings = []
    repair_actions = []
    if not isinstance(component, dict):
        return None, [f'第 {index + 1} 个元件不是对象，已忽略。'], ['drop_non_object_component']

    component_type = component.get('type')
    if component_type not in SUPPORTED_COMPONENT_TYPES:
        return None, [f'忽略不支持的元件类型：{component_type or "unknown"}。'], ['drop_unsupported_component']

    props = default_component_props(component_type, rules)
    incoming_props = component.get('properties') if isinstance(component.get('properties'), dict) else {}
    if component.get('properties') is not None and not isinstance(component.get('properties'), dict):
        warnings.append(f'元件 {component.get("id") or index + 1} 的 properties 非法，已回退默认值。')
        repair_actions.append('reset_invalid_component_properties')

    props.update(incoming_props)
    rotation = _number(props.get('rotation', component.get('rotation', 0)), 0)
    if rules.get('normalizeRotationToRightAngles', True):
        snapped_rotation = int((round(rotation / 90.0) * 90) % 360)
        if snapped_rotation != rotation:
            repair_actions.append('normalize_component_rotation')
        rotation = snapped_rotation
    props['rotation'] = rotation

    expected_unit = EXPECTED_UNITS.get(component_type)
    if expected_unit is not None:
        actual_unit = props.get('unit')
        if actual_unit not in (expected_unit, None, ''):
            warnings.append(f'元件 {component.get("id") or index + 1} 的单位 {actual_unit} 非法，已改为 {expected_unit}。')
            repair_actions.append('reset_invalid_unit')
            props['unit'] = expected_unit
        elif actual_unit in (None, ''):
            props['unit'] = expected_unit

    x = _snap(_number(component.get('x'), 0), rules['snapToGrid'])
    y = _snap(_number(component.get('y'), 0), rules['snapToGrid'])
    if x != component.get('x') or y != component.get('y'):
        repair_actions.append('snap_component_to_grid')

    normalized = {
        'id': _normalize_id(component.get('id'), 'comp', index + 1),
        'type': component_type,
        'x': x,
        'y': y,
        'properties': _coerce_properties(component_type, props, rules),
    }
    return normalized, warnings, repair_actions


def _normalize_wire(wire, index, rules):
    warnings = []
    repair_actions = []
    if not isinstance(wire, dict):
        return None, [f'第 {index + 1} 条导线不是对象，已忽略。'], ['drop_non_object_wire']

    raw_points = wire.get('points')
    if not isinstance(raw_points, list) or len(raw_points) != 4:
        return None, [f'第 {index + 1} 条导线 points 非法，已忽略。'], ['drop_invalid_wire_points']

    points = [_snap(_number(value, 0), rules['snapToGrid']) for value in raw_points[:4]]
    if points != raw_points[:4]:
        repair_actions.append('snap_wire_to_grid')

    normalized = {
        'id': _normalize_id(wire.get('id'), 'wire', index + 1),
        'points': points,
    }
    return normalized, warnings, repair_actions


def _coerce_properties(component_type, props, rules):
    result = json.loads(json.dumps(props))
    numeric_fields = {
        'rotation',
        'value',
        'resistance',
        'freq',
        'ratedV',
        'ratedP',
        'internalResistance',
        'percent',
        'currentRes',
        'fixedPin',
    }
    for field in list(result.keys()):
        if field in numeric_fields:
            result[field] = _number(result[field], default_component_props(component_type, rules).get(field, 0))
    if component_type == 'switch':
        result['isOpen'] = bool(result.get('isOpen', True))
    if component_type == 'potentiometer':
        result['percent'] = max(0.01, min(100.0, float(result.get('percent', 0.5))))
        if result['percent'] > 1:
            result['percent'] = result['percent'] / 100.0
        result['fixedPin'] = int(_number(result.get('fixedPin', 0), 0))
        result['connectionMode'] = result.get('connectionMode') or 'rheostat'
        base_value = float(_number(result.get('value', 100), 100))
        result['currentRes'] = float(_number(result.get('currentRes', base_value * result['percent']), base_value * result['percent']))
    if component_type in {'voltmeter', 'ammeter'}:
        result['internalResistance'] = max(0.0, float(result.get('internalResistance', 0)))
    result['rotation'] = int(result.get('rotation', 0)) % 360
    return result


def _build_pin_map(components):
    pins = []
    for component in components:
        pins.extend(_component_pins(component))
    return pins


def _component_pins(component):
    rotation = int(_number(component.get('properties', {}).get('rotation'), 0)) % 360
    radians = math.radians(rotation)
    cos_v = round(math.cos(radians))
    sin_v = round(math.sin(radians))
    x = _number(component.get('x'), 0)
    y = _number(component.get('y'), 0)
    pins = [
        {'x': x + (-40 * cos_v), 'y': y + (-40 * sin_v)},
        {'x': x + (40 * cos_v), 'y': y + (40 * sin_v)},
    ]
    if component.get('type') == 'potentiometer':
        pins.append({'x': x + (40 * sin_v), 'y': y + (-40 * cos_v)})
    return pins


def _snap_wire_to_pins(wire, pins, rules, repair_actions):
    points = list(wire['points'])
    for offset in (0, 2):
        nearest = None
        for pin in pins:
            dx = pin['x'] - points[offset]
            dy = pin['y'] - points[offset + 1]
            dist = math.hypot(dx, dy)
            if dist <= rules['mergeNearbyPinsPx'] and (nearest is None or dist < nearest[0]):
                nearest = (dist, pin)
        if nearest is not None:
            points[offset] = nearest[1]['x']
            points[offset + 1] = nearest[1]['y']
            repair_actions.append('snap_wire_endpoint_to_pin')
    return {'id': wire['id'], 'points': points}


def _compute_next_id(components, wires, incoming_next_id):
    max_id = 0
    for item in list(components) + list(wires):
        match = re.search(r'_(\d+)$', str(item.get('id', '')))
        if match:
            max_id = max(max_id, int(match.group(1)))
    suggested = int(_number(incoming_next_id, max_id + 1))
    return max(max_id + 1, suggested)


def _normalize_id(value, prefix, fallback_index):
    text = str(value or '').strip()
    if re.match(r'^[A-Za-z]+_\d+$', text):
        return text
    return f'{prefix}_{fallback_index}'


def _string_list(value):
    if not isinstance(value, list):
        return []
    return [str(item) for item in value if str(item).strip()]


def _dedupe_strings(values):
    result = []
    seen = set()
    for value in values:
        text = str(value).strip()
        if not text or text in seen:
            continue
        seen.add(text)
        result.append(text)
    return result


def _number(value, fallback=0):
    try:
        return float(value)
    except (TypeError, ValueError):
        return fallback


def _snap(value, grid):
    return int(round(float(value) / grid) * grid)


def _join_url(base_url, suffix):
    return f'{base_url.rstrip("/")}{suffix}'


def _extract_content_text(payload):
    if not isinstance(payload, dict):
        return ''
    choices = payload.get('choices')
    if isinstance(choices, list) and choices:
        message = choices[0].get('message', {})
        content = message.get('content')
        if isinstance(content, str):
            return content
        if isinstance(content, list):
            text_fragments = []
            for item in content:
                if isinstance(item, dict) and item.get('type') in {'text', 'output_text'}:
                    text_fragments.append(item.get('text') or item.get('output_text') or '')
            return '\n'.join(fragment for fragment in text_fragments if fragment)
    output = payload.get('output')
    if isinstance(output, list):
        text_fragments = []
        for item in output:
            content = item.get('content') if isinstance(item, dict) else None
            if isinstance(content, list):
                for chunk in content:
                    if isinstance(chunk, dict) and chunk.get('type') in {'output_text', 'text'}:
                        text_fragments.append(chunk.get('text') or chunk.get('output_text') or '')
        if text_fragments:
            return '\n'.join(text_fragments)
    if isinstance(payload.get('output_text'), str):
        return payload['output_text']
    return ''


def _extract_json_object(text):
    text = str(text or '').strip()
    if not text:
        raise RecognitionError('视觉模型返回了空文本。')
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    fenced = re.search(r'```(?:json)?\s*(\{.*\})\s*```', text, flags=re.S)
    if fenced:
        return json.loads(fenced.group(1))

    start = text.find('{')
    if start == -1:
        raise RecognitionError('视觉模型返回中未找到 JSON 对象。')

    depth = 0
    in_string = False
    escape = False
    for index in range(start, len(text)):
        char = text[index]
        if in_string:
            if escape:
                escape = False
            elif char == '\\':
                escape = True
            elif char == '"':
                in_string = False
            continue
        if char == '"':
            in_string = True
        elif char == '{':
            depth += 1
        elif char == '}':
            depth -= 1
            if depth == 0:
                candidate = text[start:index + 1]
                return json.loads(candidate)
    raise RecognitionError('视觉模型返回的 JSON 不完整。')
