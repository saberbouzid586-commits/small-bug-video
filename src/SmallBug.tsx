// 20s @30fps. Panels stay still; the characters (cut out of your comic) are the things that move.
// Register: <Composition id="SmallBug" component={SmallBug} durationInFrames={600} fps={30} width={1920} height={1080} />
// Deps: remotion, @remotion/transitions, @remotion/google-fonts (Remocn components are optional here)
import React from "react";
import {
  AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { TransitionSeries, springTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { loadFont } from "@remotion/google-fonts/PatrickHand";

const { fontFamily: FONT } = loadFont();
const PAPER = "#f6f0e4";
const INK = "#1c1a17";
const RED = "#c8372d"; // the single accent: the bill
const T = 15; // fade frames; 195 + 210 + 225 - 2*15 = 600
const PW = 1700; // panel width on the 1920 canvas
const PANEL_TOP = 230;

// ---------- building blocks ----------
type Box = { x: number; y: number; w: number; h: number };

const Panel: React.FC<{ bg: string; pw: number; ph: number; children: React.ReactNode }> = ({
  bg, pw, ph, children,
}) => (
  <div style={{ position: "absolute", left: (1920 - PW) / 2, top: PANEL_TOP, width: PW, height: (PW * ph) / pw,
    border: `3px solid ${INK}`, borderRadius: 14, overflow: "hidden" }}>
    <Img src={staticFile(bg)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
    <PanelCtx.Provider value={{ pw, ph }}>{children}</PanelCtx.Provider>
  </div>
);
const PanelCtx = React.createContext({ pw: 1122, ph: 434 });

const Sprite: React.FC<{
  src: string; box: Box; origin?: string; transform?: string; opacity?: number;
}> = ({ src, box, origin = "50% 100%", transform, opacity = 1 }) => {
  const { pw, ph } = React.useContext(PanelCtx);
  return (
    <Img src={staticFile(src)} style={{
      position: "absolute", left: `${(box.x / pw) * 100}%`, top: `${(box.y / ph) * 100}%`,
      width: `${(box.w / pw) * 100}%`, height: `${(box.h / ph) * 100}%`,
      transformOrigin: origin, transform, opacity,
    }} />
  );
};

const Caption: React.FC<{ text: string; start?: number; cps?: number }> = ({ text, start = 0, cps = 22 }) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.floor(((f - start) / 30) * cps));
  return (
    <div style={{ position: "absolute", top: 80, width: "100%", textAlign: "center",
      fontFamily: FONT, fontSize: 88, color: INK }}>{text.slice(0, n)}</div>
  );
};

const SubLine: React.FC<{ text: string; from: number; to: number }> = ({ text, from, to }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [from, from + 10, to - 10, to], [0, 1, 1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  return (
    <div style={{ position: "absolute", bottom: 90, width: "100%", textAlign: "center",
      fontFamily: FONT, fontSize: 56, color: "#6b6455", opacity: o }}>{text}</div>
  );
};

// A hop: always >= 0, peaks mid-period. Squash on landing via the phase.
const hop = (f: number, amp: number, period: number) => Math.abs(Math.sin((f / period) * Math.PI)) * amp;
const squash = (f: number, period: number) => {
  const p = Math.abs(Math.sin((f / period) * Math.PI)); // 0 on the ground
  return { sy: 1 + (1 - p) * -0.06 + p * 0.04, sx: 1 + (1 - p) * 0.05 - p * 0.03 };
};
const useIn = (delay: number, damping = 12) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping, stiffness: 120 } });
};

// ---------- scene 1: "Can you fix this one small bug?" ----------
const Scene1 = () => {
  const f = useCurrentFrame();
  const robotIn = useIn(8);
  const boyIn = useIn(0, 18);
  // boy leans toward the wall and jabs his finger forward on a loop
  const jab = interpolate(f % 70, [0, 12, 24, 70], [0, 1, 0, 0], { easing: Easing.inOut(Easing.quad) }) * (f > 55 ? 1 : 0);
  const sway = Math.sin(f / 18) * 1.2;
  const headBob = Math.sin(f / 7) * 2;
  const rb = squash(f, 22);
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Panel bg="p1_bg.jpg" pw={1122} ph={434}>
        <Sprite src="p1_boy.png" box={{ x: 239, y: 39, w: 353, h: 395 }} origin="55% 100%"
          opacity={boyIn}
          transform={`translate(${jab * 26 + (1 - boyIn) * -60}px, ${headBob}px) rotate(${sway - jab * 2.5}deg)`} />
        <Sprite src="p1_robot.png" box={{ x: 70, y: 176, w: 202, h: 258 }}
          transform={`translateY(${(1 - robotIn) * 120 - hop(Math.max(0, f - 25), 26, 22)}px) rotate(${Math.sin(f / 9) * 3}deg) scale(${rb.sx}, ${rb.sy})`} />
      </Panel>
      <Caption text="Me: Can you fix this one small bug?" start={10} />
      <SubLine text="It’s just a tiny crack." from={105} to={190} />
    </AbsoluteFill>
  );
};

// ---------- scene 2: Claude over-delivers ----------
const Scene2 = () => {
  const f = useCurrentFrame();
  const boyIn = useIn(6, 14);
  const robotIn = useIn(14, 9);
  const trembleAmt = interpolate(f, [30, 60], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rb = squash(f, 16);
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Panel bg="p2_bg.jpg" pw={1122} ph={450}>
        <Sprite src="p2_boy.png" box={{ x: 37, y: 188, w: 165, h: 262 }} origin="50% 100%"
          opacity={boyIn}
          transform={`translate(${Math.sin(f * 1.9) * 2.5 * trembleAmt}px, ${Math.cos(f * 1.4) * 1.5 * trembleAmt}px) rotate(${-3 * trembleAmt + Math.sin(f * 1.1) * trembleAmt}deg) scale(${1 + 0.05 * trembleAmt})`} />
        <Sprite src="p2_robot.png" box={{ x: 195, y: 313, w: 182, h: 137 }}
          transform={`translateY(${(1 - robotIn) * 100 - hop(Math.max(0, f - 20), 38, 16)}px) rotate(${Math.sin(f / 5) * 5}deg) scale(${rb.sx}, ${rb.sy})`} />
      </Panel>
      <Caption text="Claude:" start={4} cps={12} />
      <SubLine text="…and a ballroom, 14 new files, and a refactor." from={80} to={205} />
    </AbsoluteFill>
  );
};

// ---------- scene 3: Billing Time! ----------
const Scene3 = () => {
  const f = useCurrentFrame();
  const robotIn = useIn(0, 11);
  const boyPop = useIn(34, 7);
  const panic = interpolate(f, [34, 70], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const amount = interpolate(f, [60, 150], [0, 12482.7], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic),
  });
  const pop = interpolate(f, [4, 16, 28], [0.6, 1.18, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rb = squash(f, 20);
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Panel bg="p3_bg.jpg" pw={1122} ph={408}>
        <Sprite src="p3_robot.png" box={{ x: 89, y: 54, w: 593, h: 345 }} origin="20% 100%"
          transform={`translate(${(1 - robotIn) * -300}px, ${-hop(Math.max(0, f - 20), 14, 20)}px) rotate(${Math.sin(f / 11) * 2}deg) scale(${rb.sx}, ${rb.sy})`} />
        <Sprite src="p3_boy.png" box={{ x: 574, y: 19, w: 533, h: 380 }} origin="60% 100%"
          opacity={interpolate(boyPop, [0, 0.2], [0, 1], { extrapolateRight: "clamp" })}
          transform={`translate(${Math.sin(f * 2.3) * 5 * panic}px, ${Math.cos(f * 1.7) * 3 * panic}px) rotate(${Math.sin(f * 1.3) * 1.8 * panic}deg) scale(${0.9 + 0.1 * boyPop})`} />
      </Panel>
      <div style={{ position: "absolute", top: 70, width: "100%", textAlign: "center", fontFamily: FONT,
        fontSize: 100, color: INK, transform: `scale(${pop})` }}>Billing Time!</div>
      <div style={{ position: "absolute", bottom: 80, width: "100%", textAlign: "center", fontFamily: FONT,
        fontSize: 78, color: INK, opacity: f > 55 ? 1 : 0 }}>
        Total:{" "}
        <span style={{ color: RED, borderBottom: `5px solid ${RED}` }}>
          ${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      </div>
    </AbsoluteFill>
  );
};

export const SmallBug = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={195}><Scene1 /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={springTiming({ durationInFrames: T })} />
      <TransitionSeries.Sequence durationInFrames={210}><Scene2 /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={springTiming({ durationInFrames: T })} />
      <TransitionSeries.Sequence durationInFrames={225}><Scene3 /></TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
