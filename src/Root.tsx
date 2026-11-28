import React from "react";
import { Composition } from "remotion";
import { SmallBug } from "./SmallBug";

export const Root: React.FC = () => (
  <Composition id="SmallBug" component={SmallBug} durationInFrames={600} fps={30} width={1920} height={1080} />
);
