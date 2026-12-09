import { Logo as VisualizerLogo } from '@midscene/visualizer';
import logoSrc from '../assets/arcsite_logo.webp';

export const Logo = ({ hideLogo }: { hideLogo?: boolean }) => (
  <VisualizerLogo
    hideLogo={hideLogo}
    lightSrc={logoSrc}
    darkSrc={logoSrc}
    href="https://www.arcsite.com/"
  />
);
