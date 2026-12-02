// ==============================================================================
// Centralized Color & Theme Configuration File
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// STRICT CONSTRAINT: Clean, solid, modern enterprise colors ONLY. NO GRADIENTS.
// Beside EVERY color definition, explicit comments detail where it is displayed.
// ==============================================================================

export const THEME_COLORS = {
  // Brand Primary Solid Colors
  primary: '#0f766e', // Teal 700: Main CTA buttons, active navigation indicator, brand logos, and table header accents
  primaryHover: '#115e59', // Teal 800: Hover state for primary buttons, active dropdown item selections, and pressed card states
  primarySubtle: '#ccfbf1', // Teal 100: Light badge backgrounds, selected filter pill backgrounds in light mode
  primarySubtleDark: '#134e4a', // Teal 900: Dark mode subtle highlight borders and badge backgrounds

  // Brand Accent Solid Colors (Secondary Focus)
  accent: '#0369a1', // Sky 700: Secondary action buttons, target link highlights, task platform badges, and balance metrics
  accentHover: '#075985', // Sky 800: Secondary button hover state and active pagination controls
  accentSubtle: '#e0f2fe', // Sky 100: Buyer order status tag backgrounds in light mode
  accentSubtleDark: '#0c4a6e', // Sky 900: Buyer order status tag backgrounds in dark mode

  // Semantic Status Colors (Clean Solids Only)
  success: '#15803d', // Green 700: Approved task proofs, completed order badges, available wallet balance figures, and success modals
  successHover: '#166534', // Green 800: Positive confirmation buttons and approved audit action highlights
  successSubtle: '#dcfce7', // Green 100: Success toast notification container fills and verified freelancer badges (light mode)
  successSubtleDark: '#14532d', // Green 900: Success notification container fills and positive balance chips (dark mode)

  warning: '#b45309', // Amber 700: Pending task approvals, pending payment verifications, and warning confirmation dialogs
  warningHover: '#92400e', // Amber 800: Warning action buttons and dispute in-progress markers
  warningSubtle: '#fef3c7', // Amber 100: Pending badge background and notice announcement bar in light mode
  warningSubtleDark: '#78350f', // Amber 900: Pending badge background and alert chip borders in dark mode

  danger: '#b91c1c', // Red 700: Cancelled order markers, rejected task proof badges, withdrawal cancellation, and destructive delete triggers
  dangerHover: '#991b1b', // Red 800: Destructive modal confirm button hover states and flag account action
  dangerSubtle: '#fee2e2', // Red 100: Error alert banners and rejected withdrawal explanation containers in light mode
  dangerSubtleDark: '#7f1d1d', // Red 900: Error alert banners and rejected proof message cards in dark mode

  // Neutral Background & Surface Ramps (Graphite / Modern Monospace Slate)
  bgLight: '#f8fafc', // Slate 50: Global page background in light mode and outer canvas container
  cardLight: '#ffffff', // Pure White: Elevated card surfaces, modal dialog content boxes, and dropdown menus in light mode
  cardMutedLight: '#f1f5f9', // Slate 100: Table header striping, code blocks, and subtle input field backdrops in light mode
  borderLight: '#cbd5e1', // Slate 300: Card borders, input outlines, table divider lines, and tab navigations in light mode

  bgDark: '#0b0f19', // Dark Pitch Navy/Slate: Global page background in dark mode and high-contrast viewport base
  cardDark: '#111827', // Gray 900: Elevated card surfaces, modal containers, and dashboard drawer menus in dark mode
  cardMutedDark: '#1f2937', // Gray 800: Table header backgrounds, input field containers, and nested task cards in dark mode
  borderDark: '#374151', // Gray 700: Dark mode card borders, dialog boundaries, and subtle dividing separators

  // Typography Solid Contrast Colors
  textPrimaryLight: '#0f172a', // Slate 900: High-contrast primary page headings and body text in light mode
  textSecondaryLight: '#475569', // Slate 600: Subtitles, helper text, input labels, and meta timestamps in light mode
  textMutedLight: '#94a3b8', // Slate 400: Placeholder copy, disabled button text, and subtle breadcrumb dividers in light mode

  textPrimaryDark: '#f9fafb', // Gray 50: High-contrast headings and prominent text figures in dark mode
  textSecondaryDark: '#9ca3af', // Gray 400: Subtitles, secondary table information, and descriptions in dark mode
  textMutedDark: '#6b7280' // Gray 500: Placeholder labels, inactive icons, and footer disclaimer copy in dark mode
};
