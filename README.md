# motionface-share — 口播片动效组件（Remotion）

从《弹幕直播游戏》粉丝口播片（第 6 期）剪辑工程抽出的 4 个独立动效组件，均为纯 Remotion（React），帧确定、无外部依赖，横竖屏自适应由调用方决定。

## 组件清单

| 组件 | 说明 | 适用 |
|---|---|---|
| `DanmakuFly` | 弹幕气泡从右向左飞过，可多条错开 | 直播/互动语境装饰 |
| `NumberRoll` | 数字 0→目标值滚动（ease-out cubic）+ spring 缩放弹出 | 数据类强调 |
| `FlowPipeline` | 节点逐个弹入 + 连接线双粒子流动，支持横排/纵排 | 流程、链路讲解 |
| `CircleAnnotation` | SVG 椭圆 stroke-dash 逐笔圈注 + 发光，多个圈注自动错开 | 截图重点标注 |

`PopText` 为通用依赖（spring 缩放入场、定时出场），已内含。

## 用法

```tsx
import {DanmakuFly, NumberRoll, FlowPipeline, CircleAnnotation} from './components';

// 弹幕
<DanmakuFly from={30} text="主播好呀" top={150} durSec={2.6} />

// 数字滚动
<NumberRoll value={23.6} decimals={1} from={60} suffix=" 元" style={{fontSize: 128, fontWeight: 900, color: '#ffd84d'}} />

// 流程链路
<FlowPipeline
  nodes={[
    {label: '弹幕进来', x: 235, y: 360, at: 0.6, color: '#5ad2ff'},
    {label: '采集', x: 605, y: 620, at: 2.0, color: '#5ad2ff'},
    {label: '解析', x: 975, y: 880, at: 3.4, color: '#ffd84d'},
  ]}
  wide
  stamp={{from: 8, text: '链路已跑通 ✓'}}
/>

// 圈注（叠加在 <Img> 上，坐标基于原图像素）
<div style={{position: 'relative'}}>
  <Img src={...} style={{width: 1360}} />
  <CircleAnnotation rings={[{x: 400, y: 300, rx: 120, ry: 60}]} imgW={2000} imgH={1200} cardW={1360} />
</div>
```

## 参数说明

- 所有 `from`/`at`/时间参数单位为帧（30fps 基准）或秒（FlowPipeline 的 `at`、stamp.from）。
- `CircleAnnotation` 的 `rings` 坐标基于原图像素，`imgW/imgH` 用于换算到 `cardW` 显示宽度。

## 许可

代码 MIT，可自由复用/复刻。视觉风格（配色、字号）按需改。
