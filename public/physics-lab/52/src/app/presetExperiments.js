const c = (id, type, x, y, properties) => ({
    id: `comp_${id}`,
    type,
    x,
    y,
    properties
});

const w = (id, x1, y1, x2, y2) => ({
    id: `wire_${id}`,
    points: [x1, y1, x2, y2]
});

export const presetExperiments = [
    {
        name: 'Series Bulb Demo',
        data: {
            components: [
                c(1, 'battery', 260, 360, { value: 6, unit: 'V', rotation: 0, resistance: 0.5 }),
                c(2, 'ammeter', 420, 240, { value: 0, unit: 'A', rotation: 0 }),
                c(3, 'bulb', 620, 240, { value: 3, unit: 'V', rotation: 0, ratedV: 3, ratedP: 1.8 }),
                c(4, 'voltmeter', 620, 140, { value: 0, unit: 'V', rotation: 0 })
            ],
            wires: [
                w(5, 220, 360, 380, 240),
                w(6, 460, 240, 580, 240),
                w(7, 660, 240, 300, 360),
                w(8, 580, 140, 580, 240),
                w(9, 660, 140, 660, 240)
            ],
            nextId: 10
        }
    },
    {
        name: 'Parallel Current Demo',
        data: {
            components: [
                c(1, 'battery', 260, 400, { value: 6, unit: 'V', rotation: 0, resistance: 0.5 }),
                c(2, 'ammeter', 420, 240, { value: 0, unit: 'A', rotation: 0 }),
                c(3, 'resistor', 640, 180, { value: 20, unit: '\u03A9', rotation: 0 }),
                c(4, 'resistor', 640, 300, { value: 10, unit: '\u03A9', rotation: 0 }),
                c(5, 'voltmeter', 640, 100, { value: 0, unit: 'V', rotation: 0 })
            ],
            wires: [
                w(6, 220, 400, 380, 240),
                w(7, 460, 240, 600, 180),
                w(8, 460, 240, 600, 300),
                w(9, 680, 180, 300, 400),
                w(10, 680, 300, 300, 400),
                w(11, 600, 100, 600, 180),
                w(12, 680, 100, 680, 180)
            ],
            nextId: 13
        }
    },
    {
        name: 'Voltage Divider',
        data: {
            components: [
                c(1, 'battery', 220, 400, { value: 9, unit: 'V', rotation: 0, resistance: 0.4 }),
                c(2, 'ammeter', 380, 260, { value: 0, unit: 'A', rotation: 0 }),
                c(3, 'resistor', 560, 260, { value: 10, unit: '\u03A9', rotation: 0 }),
                c(4, 'resistor', 740, 260, { value: 20, unit: '\u03A9', rotation: 0 }),
                c(5, 'voltmeter', 740, 140, { value: 0, unit: 'V', rotation: 0 })
            ],
            wires: [
                w(6, 180, 400, 340, 260),
                w(7, 420, 260, 520, 260),
                w(8, 600, 260, 700, 260),
                w(9, 780, 260, 260, 400),
                w(10, 700, 140, 700, 260),
                w(11, 780, 140, 780, 260)
            ],
            nextId: 12
        }
    },
    {
        name: 'Wheatstone Bridge',
        data: {
            components: [
                c(1, 'battery', 260, 420, { value: 6, unit: 'V', rotation: 0, resistance: 0.3 }),
                c(2, 'resistor', 480, 220, { value: 10, unit: '\u03A9', rotation: 0 }),
                c(3, 'resistor', 480, 360, { value: 20, unit: '\u03A9', rotation: 0 }),
                c(4, 'resistor', 760, 220, { value: 15, unit: '\u03A9', rotation: 0 }),
                c(5, 'resistor', 760, 360, { value: 30, unit: '\u03A9', rotation: 0 }),
                c(6, 'voltmeter', 620, 290, { value: 0, unit: 'V', rotation: 90 })
            ],
            wires: [
                w(7, 220, 420, 220, 220),
                w(8, 220, 220, 440, 220),
                w(9, 220, 420, 220, 360),
                w(10, 220, 360, 440, 360),
                w(11, 520, 220, 720, 220),
                w(12, 520, 360, 720, 360),
                w(13, 800, 220, 900, 220),
                w(14, 900, 220, 900, 420),
                w(15, 800, 360, 900, 360),
                w(16, 900, 420, 300, 420),
                w(17, 620, 250, 620, 220),
                w(18, 620, 330, 620, 360)
            ],
            nextId: 19
        }
    },
    {
        name: 'VA Resistor',
        data: {
            components: [
                c(1, 'battery', 260, 420, { value: 6, unit: 'V', rotation: 0, resistance: 0.5 }),
                c(2, 'ammeter', 420, 260, { value: 0, unit: 'A', rotation: 0 }),
                c(3, 'potentiometer', 560, 260, { value: 20, unit: '\u03A9', rotation: 0, percent: 0.2, currentRes: 4, connectionMode: 'rheostat', fixedPin: 0 }),
                c(4, 'resistor', 760, 260, { value: 10, unit: '\u03A9', rotation: 0 }),
                c(5, 'voltmeter', 760, 140, { value: 0, unit: 'V', rotation: 0 })
            ],
            wires: [
                w(6, 220, 420, 220, 260),
                w(7, 220, 260, 380, 260),
                w(8, 460, 260, 520, 260),
                w(9, 560, 220, 560, 180),
                w(10, 560, 180, 720, 180),
                w(11, 720, 180, 720, 260),
                w(12, 800, 260, 800, 420),
                w(13, 800, 420, 300, 420),
                w(14, 720, 140, 720, 260),
                w(15, 800, 140, 800, 260)
            ],
            nextId: 16
        }
    },
    {
        name: 'RC Charge',
        data: {
            components: [
                c(1, 'battery', 220, 400, { value: 6, unit: 'V', rotation: 0, resistance: 0.2 }),
                c(2, 'ammeter', 380, 260, { value: 0, unit: 'A', rotation: 0 }),
                c(3, 'resistor', 560, 260, { value: 30, unit: '\u03A9', rotation: 0 }),
                c(4, 'capacitor', 760, 260, { value: 220, unit: '\u03BCF', rotation: 0 }),
                c(5, 'voltmeter', 760, 140, { value: 0, unit: 'V', rotation: 0 })
            ],
            wires: [
                w(6, 180, 400, 340, 260),
                w(7, 420, 260, 520, 260),
                w(8, 600, 260, 720, 260),
                w(9, 800, 260, 260, 400),
                w(10, 720, 140, 720, 260),
                w(11, 800, 140, 800, 260)
            ],
            nextId: 12
        }
    },
    {
        name: 'VA Bulb',
        data: {
            components: [
                c(1, 'battery', 260, 420, { value: 6, unit: 'V', rotation: 0, resistance: 0.5 }),
                c(2, 'ammeter', 420, 260, { value: 0, unit: 'A', rotation: 0 }),
                c(3, 'potentiometer', 560, 260, { value: 20, unit: '\u03A9', rotation: 0, percent: 0.25, currentRes: 5, connectionMode: 'rheostat', fixedPin: 0 }),
                c(4, 'bulb', 760, 260, { value: 3, unit: 'V', rotation: 0, ratedV: 3, ratedP: 1.8 }),
                c(5, 'voltmeter', 760, 140, { value: 0, unit: 'V', rotation: 0 })
            ],
            wires: [
                w(6, 220, 420, 220, 260),
                w(7, 220, 260, 380, 260),
                w(8, 460, 260, 520, 260),
                w(9, 560, 220, 560, 180),
                w(10, 560, 180, 720, 180),
                w(11, 720, 180, 720, 260),
                w(12, 800, 260, 800, 420),
                w(13, 800, 420, 300, 420),
                w(14, 720, 140, 720, 260),
                w(15, 800, 140, 800, 260)
            ],
            nextId: 16
        }
    },
    {
        name: 'RL Step',
        data: {
            components: [
                c(1, 'battery', 220, 400, { value: 6, unit: 'V', rotation: 0, resistance: 0.2 }),
                c(2, 'ammeter', 380, 260, { value: 0, unit: 'A', rotation: 0 }),
                c(3, 'resistor', 560, 260, { value: 10, unit: '\u03A9', rotation: 0 }),
                c(4, 'inductor', 760, 260, { value: 120, unit: 'mH', resistance: 1, rotation: 0 }),
                c(5, 'voltmeter', 760, 140, { value: 0, unit: 'V', rotation: 0 })
            ],
            wires: [
                w(6, 180, 400, 340, 260),
                w(7, 420, 260, 520, 260),
                w(8, 600, 260, 720, 260),
                w(9, 800, 260, 260, 400),
                w(10, 720, 140, 720, 260),
                w(11, 800, 140, 800, 260)
            ],
            nextId: 12
        }
    },
    {
        name: 'Pot Rheostat Bulb',
        data: {
            components: [
                c(1, 'battery', 260, 360, { value: 6, unit: 'V', rotation: 0, resistance: 0.5 }),
                c(2, 'potentiometer', 480, 240, { value: 20, unit: '\u03A9', rotation: 0, percent: 0.3, currentRes: 6, connectionMode: 'rheostat', fixedPin: 0 }),
                c(3, 'bulb', 680, 240, { value: 3, unit: 'V', rotation: 0, ratedV: 3, ratedP: 1.8 })
            ],
            wires: [
                w(4, 220, 360, 220, 240),
                w(5, 220, 240, 440, 240),
                w(6, 480, 200, 480, 180),
                w(7, 480, 180, 640, 180),
                w(8, 640, 180, 640, 240),
                w(9, 720, 240, 720, 360),
                w(10, 720, 360, 300, 360)
            ],
            nextId: 11
        }
    },
    {
        name: 'Diode Demo',
        data: {
            components: [
                c(1, 'battery', 260, 360, { value: 6, unit: 'V', rotation: 0, resistance: 0.5 }),
                c(2, 'ammeter', 420, 240, { value: 0, unit: 'A', rotation: 0 }),
                c(3, 'resistor', 600, 240, { value: 20, unit: '\u03A9', rotation: 0 }),
                c(4, 'diode', 780, 240, { value: 0, unit: '', rotation: 0 })
            ],
            wires: [
                w(5, 220, 360, 380, 240),
                w(6, 460, 240, 560, 240),
                w(7, 640, 240, 740, 240),
                w(8, 820, 240, 300, 360)
            ],
            nextId: 9
        }
    },
    {
        name: 'Half-Wave Rectifier',
        data: {
            components: [
                c(1, 'ac_source', 220, 360, { value: 10, unit: 'V', freq: 50, rotation: 0 }),
                c(2, 'ammeter', 380, 240, { value: 0, unit: 'A', rotation: 0 }),
                c(3, 'diode', 560, 240, { value: 0, unit: '', rotation: 0 }),
                c(4, 'resistor', 740, 240, { value: 30, unit: '\u03A9', rotation: 0 }),
                c(5, 'voltmeter', 740, 120, { value: 0, unit: 'V', rotation: 0 })
            ],
            wires: [
                w(6, 180, 360, 340, 240),
                w(7, 420, 240, 520, 240),
                w(8, 600, 240, 700, 240),
                w(9, 780, 240, 260, 360),
                w(10, 700, 120, 700, 240),
                w(11, 780, 120, 780, 240)
            ],
            nextId: 12
        }
    },
    {
        name: 'LC AC Demo',
        data: {
            components: [
                c(1, 'ac_source', 220, 340, { value: 8, unit: 'V', freq: 50, rotation: 0 }),
                c(2, 'ammeter', 400, 240, { value: 0, unit: 'A', rotation: 0 }),
                c(3, 'inductor', 600, 240, { value: 50, unit: 'mH', resistance: 1, rotation: 0 }),
                c(4, 'capacitor', 780, 240, { value: 100, unit: '\u03BCF', rotation: 0 }),
                c(5, 'voltmeter', 780, 120, { value: 0, unit: 'V', rotation: 0 })
            ],
            wires: [
                w(6, 180, 340, 360, 240),
                w(7, 440, 240, 560, 240),
                w(8, 640, 240, 740, 240),
                w(9, 820, 240, 260, 340),
                w(10, 740, 120, 740, 240),
                w(11, 820, 120, 820, 240)
            ],
            nextId: 12
        }
    },
    {
        name: 'RLC AC Demo',
        data: {
            components: [
                c(1, 'ac_source', 200, 360, { value: 8, unit: 'V', freq: 50, rotation: 0 }),
                c(2, 'ammeter', 360, 240, { value: 0, unit: 'A', rotation: 0 }),
                c(3, 'resistor', 520, 240, { value: 10, unit: '\u03A9', rotation: 0 }),
                c(4, 'inductor', 680, 240, { value: 50, unit: 'mH', resistance: 1, rotation: 0 }),
                c(5, 'capacitor', 840, 240, { value: 100, unit: '\u03BCF', rotation: 0 }),
                c(6, 'voltmeter', 840, 120, { value: 0, unit: 'V', rotation: 0 })
            ],
            wires: [
                w(7, 160, 360, 320, 240),
                w(8, 400, 240, 480, 240),
                w(9, 560, 240, 640, 240),
                w(10, 720, 240, 800, 240),
                w(11, 880, 240, 240, 360),
                w(12, 800, 120, 800, 240),
                w(13, 880, 120, 880, 240)
            ],
            nextId: 14
        }
    }
];
