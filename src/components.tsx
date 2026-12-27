import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

/* 通用依赖 */
export const FONT = "'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif";

export const PopText: React.FC<{
  from: number;
  duration: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({from, duration, style, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - from;
  if (local < -2 || local > duration) return null;
  const s = spring({frame: local, fps, config: {damping: 14, stiffness: 200, mass: 0.7}, durationInFrames: 26});
  const out = local > duration - 8 ? interpolate(local, [duration - 8, duration], [1, 0]) : 1;
  return <div style={{opacity: Math.min(s, 1) * out, transform: `scale(${0.6 + 0.4 * s})`, ...style}}>{children}</div>;
};

/* ============ 1. 弹幕飞过 DanmakuFly ============ */
export const DanmakuFly: React.FC<{from: number; text: string; top: number; durSec?: number}> = ({
  from,
  text,
  top,
  durSec = 2.6,
}) => {
  const frame = useCurrentFrame();
  const {width} = useVideoConfig();
  const local = frame - from;
  const total = Math.round(durSec * 30);
  if (local < 0 || local > total) return null;
  const x = interpolate(local, [0, total], [width + 70, -460]);
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: x,
        background: 'rgba(255,255,255,0.92)',
        color: '#123',
        fontFamily: FONT,
        fontSize: 42,
        fontWeight: 800,
        padding: '12px 26px',
        borderRadius: 40,
        whiteSpace: 'nowrap',
        boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
      }}
    >
      {text}
    </div>
  );
};

/* ============ 2. 数字滚动 NumberRoll ============ */
export const NumberRoll: React.FC<{
  value: number;
  decimals?: number;
  from: number;
  rollFrames?: number;
  style?: React.CSSProperties;
  suffix?: string;
}> = ({value, decimals = 0, from, rollFrames = 28, style, suffix = ''}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - from;
  if (local < 0) return null;
  const p = interpolate(local, [0, rollFrames], [0, 1], {extrapolateRight: 'clamp'});
  const eased = 1 - Math.pow(1 - p, 3);
  const n = (value * eased).toFixed(decimals);
  const scale = spring({frame: local, fps, config: {damping: 13, stiffness: 190}, durationInFrames: 24});
  return (
    <span style={{display: 'inline-block', transform: `scale(${0.7 + 0.3 * scale})`, ...style}}>
      {n}
      {suffix}
    </span>
  );
};

/* ============ 3. 流程图粒子流 FlowPipeline ============ */
type NodeDef = {label: string; x: number; y: number; at: number; color: string};

export const FlowPipeline: React.FC<{
  nodes: NodeDef[];
  /** 节点排列方向：wide=横排（y 忽略），false=纵排（x 忽略） */
  wide?: boolean;
  cx?: number;
  stamp?: {from: number; text: string};
}> = ({nodes, wide = true, cx = 540, stamp}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sec = frame / fps;
  const boxW = wide ? 300 : 620;
  const boxH = wide ? 124 : 132;
  const nodeBox = (n: NodeDef) =>
    wide ? {left: n.x - boxW / 2, top: 380 - boxH / 2} : {left: cx - boxW / 2, top: n.y - boxH / 2};
  return (
    <AbsoluteFill style={{background: 'linear-gradient(160deg, #0a1220 0%, #060a12 55%, #04070c 100%)', fontFamily: FONT}}>
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(rgba(90,210,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(90,210,255,0.06) 1px, transparent 1px)',
          backgroundSize: '90px 90px',
        }}
      />
      {/* 连接线 + 流动粒子 */}
      {nodes.slice(0, -1).map((n, i) => {
        const next = nodes[i + 1];
        const active = sec > n.at + 0.9;
        if (!active) return null;
        const seg = (sec - n.at) % 1.1;
        if (wide) {
          const x1 = n.x + boxW / 2 - 4;
          const x2 = next.x - boxW / 2 + 4;
          const flow = interpolate(seg, [0, 1.1], [x1, x2]);
          const flow2 = interpolate((seg + 0.55) % 1.1, [0, 1.1], [x1, x2]);
          return (
            <React.Fragment key={i}>
              <div style={{position: 'absolute', top: 380 - 2, left: x1, width: Math.max(0, x2 - x1), height: 4, background: next.color, opacity: 0.28}} />
              {[flow, flow2].map((fx, k) => (
                <div key={k} style={{position: 'absolute', left: fx - 9, top: 380 - 9, width: 18, height: 18, borderRadius: 9, background: next.color, boxShadow: `0 0 18px ${next.color}`}} />
              ))}
            </React.Fragment>
          );
        }
        const y1 = n.y + 66;
        const y2 = next.y - 66;
        const flow = interpolate(seg, [0, 1.1], [y1, y2]);
        const flow2 = interpolate((seg + 0.55) % 1.1, [0, 1.1], [y1, y2]);
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: cx - 2, top: y1, width: 4, height: y2 - y1, background: next.color, opacity: 0.28}} />
            {[flow, flow2].map((fy, k) => (
              <div key={k} style={{position: 'absolute', left: cx - 9, top: fy - 9, width: 18, height: 18, borderRadius: 9, background: next.color, boxShadow: `0 0 18px ${next.color}`}} />
            ))}
          </React.Fragment>
        );
      })}
      {/* 节点 */}
      {nodes.map((n) => {
        const s = spring({frame: frame - Math.round(n.at * fps), fps, config: {damping: 13}, durationInFrames: 24});
        if (s <= 0) return null;
        const pos = nodeBox(n);
        return (
          <div
            key={n.label}
            style={{
              position: 'absolute',
              top: pos.top,
              left: pos.left,
              width: boxW,
              height: boxH,
              border: `4px solid ${n.color}`,
              background: `${n.color}14`,
              borderRadius: 26,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: wide ? 42 : 58,
              fontWeight: 900,
              color: '#fff',
              letterSpacing: wide ? 1 : 4,
              transform: `scale(${0.5 + 0.5 * s})`,
              opacity: Math.min(1, s),
              boxShadow: `0 0 34px ${n.color}44, inset 0 0 24px ${n.color}22`,
            }}
          >
            {n.label}
          </div>
        );
      })}
      {/* 结尾印章 */}
      {stamp ? (
        <PopText
          from={Math.round(stamp.from * fps)}
          duration={9999}
          style={{position: 'absolute', top: wide ? 640 : 1580, left: 0, right: 0, textAlign: 'center', fontSize: 60, fontWeight: 900, color: '#7CF5C0', letterSpacing: 2}}
        >
          {stamp.text}
        </PopText>
      ) : null}
    </AbsoluteFill>
  );
};

/* ============ 4. 截图圈注描边动画 CircleAnnotation ============ */
export type Ring = {x: number; y: number; rx: number; ry: number};

export const CircleAnnotation: React.FC<{
  /** 圈注坐标基于原图尺寸；imgW/imgH 为原图宽高，用于缩放换算 */
  rings: Ring[];
  imgW: number;
  imgH: number;
  /** 卡片显示宽度，高度按原图比例换算 */
  cardW: number;
  color?: string;
}> = ({rings, imgW, imgH, cardW, color = '#ff4d4f'}) => {
  const frame = useCurrentFrame();
  const s = cardW / imgW;
  const cardH = imgH * s;
  return (
    <svg width={cardW} height={cardH} style={{position: 'absolute', inset: 0}}>
      {rings.map((r, i) => {
        const cx = r.x * s;
        const cy = r.y * s;
        const rx = r.rx * s;
        const ry = Math.max(r.ry * s, 24);
        const C = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2);
        const drawStart = 14 + i * 14;
        const p = interpolate(frame, [drawStart, drawStart + 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        if (p <= 0) return null;
        return (
          <ellipse
            key={i}
            cx={cx}
            cy={cy}
            rx={rx}
            ry={Math.max(ry, rx * 0.62)}
            fill="none"
            stroke={color}
            strokeWidth={6}
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - p)}
            transform={`rotate(-3 ${cx} ${cy})`}
            style={{filter: `drop-shadow(0 0 10px ${color}88)`}}
          />
        );
      })}
    </svg>
  );
};
