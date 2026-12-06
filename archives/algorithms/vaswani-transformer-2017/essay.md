# Transformer 架构：Attention Is All You Need（2017）

## 一、历史背景

在 2014 至 2017 年初，神经机器翻译与自然语言理解主要由循环神经网络（RNN/LSTM）和卷积序列模型统治。然而 RNN 天生存在致命瓶颈：它必须按照时间步 `t = 1, 2, ..., T` 从左到右顺序计算隐藏状态，无法在 GPU 上跨序列并行训练；同时，长距离上下文信息在数十步递推后极易发生遗忘或梯度消失。

**2017 年 6 月 12 日**，谷歌大脑（Google Brain）与谷歌研究院的八位作者——**阿希什·瓦斯瓦尼（Ashish Vaswani）**、**诺姆·沙泽尔（Noam Shazeer）**、**尼基·帕尔玛（Niki Parmar）**、**雅各布·乌斯科雷特（Jakob Uszkoreit）**、**利昂·琼斯（Llion Jones）**、**艾丹·戈麦斯（Aidan N. Gomez）**、**卢卡斯·凯泽（Łukasz Kaiser）**与**伊利亚·波洛苏欣（Illia Polosukhin）**在 arXiv 上传了题为《注意力就是你所需要的一切》（*Attention Is All You Need*）的论文，并在年底 NeurIPS 大会正式发表。这篇最初为英德、英法翻译而设计的论文，最终成为了整个人工智能时代的通用架构基石。

## 二、核心技术与科学原理

Transformer 彻底移除了循环与卷积结构，仅凭**自注意力机制（Self-Attention）**与前馈网络完成全局信息交互：

- **缩放点积注意力（Scaled Dot-Product Attention）**：序列中每个词元（Token）同时线性投影为查询向量 `Q`、键向量 `K` 与值向量 `V`。通过计算矩阵乘法 `Attention(Q, K, V) = softmax(Q K^T / √d_k) V`，序列中任意两个位置无论相距多远，**路径长度永远为 `O(1)`**，且完全转化为 GPU 最擅长的高密度矩阵乘法（GEMM）。除以 `√d_k` 则防止高维内积过大导致 `softmax` 进入梯度饱和区。
- **多头注意力（Multi-Head Attention）**：将表示空间拆分为多个独立子空间（「头」），使模型能够在同一层内同时关注语法依存、指代消解与长距离语义关联。
- **位置编码（Positional Encoding）与残差归一化**：由于自注意力本身对词序置换不变，论文引入正弦/余弦三角函数位置编码注入绝对与相对位置信息，并配合残差连接（Residual Connection）与层归一化（LayerNorm）稳定深层网络训练。

## 三、历史影响与馆藏溯源

Transformer 打破了自然语言处理的算力扩展天花板，使「Scaling Law（尺度定律）」成为现实：编码器分支孕育了 BERT，解码器自回归分支孕育了 GPT 系列、LLaMA、Claude、Gemini 与 DeepSeek；随后这一架构更跨界统一了计算机视觉（ViT）、音频生成、蛋白质结构预测（AlphaFold 2/3）与多模态视频生成（Sora）。当初从 1993 年 IBM 统计翻译延续而来的「词对齐」梦想，终于在自注意力矩阵中化作了通用人工智能的神经网络底座。

本档案以 2017 年 6 月 12 日 arXiv:1706.03762 原始预印本为权威溯源，编号 **ARXIV-1706-03762-TRANSFORMER**。
