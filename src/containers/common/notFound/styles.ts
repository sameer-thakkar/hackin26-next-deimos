import { css } from '@headout/pixie/css';

/*
 * Portal flip animation — faithful to Figma spec.
 *
 * The Figma variants define two states for each portal frame:
 *   Full state: image fills container 100%, no transform.
 *   Edge state: scaleX(0) scaleY(0.6) — zero width, so the frame is
 *               completely invisible at the switch point. This is critical:
 *               using scaleX(0) instead of scaleX(-0.6) ensures the image
 *               swap is never visible, and scaleX crosses zero exactly once
 *               per transition (no double-flip artefact).
 *
 * Figma trigger: After delay 400 ms → Smart animate 300 ms,
 *                cubic-bezier(0.7, 0, 0.3, 1).
 *
 * Per-slot timing (1.0 s per portal):
 *   0.3 s  — flip-in:  edge → full size  [cubic-bezier(0.7,0,0.3,1)]
 *   0.4 s  — hold:     fully visible     [linear / no change]
 *   0.3 s  — flip-out: full size → edge  [cubic-bezier(0.7,0,0.3,1)]
 *
 * Total cycle: 6 × 1.0 s = 6 s.
 * Stagger delays: 0 s, 1 s, 2 s, 3 s, 4 s, 5 s.
 *
 * Keyframe percentages (6 s base):
 *   0 %     → opacity 0, edge  (fill-mode: backwards keeps hidden during delay)
 *   0.01 %  → opacity 1, edge  + timing: cubic-bezier(0.7,0,0.3,1)
 *   5 %     → full size (flip-in ends at 0.3/6 s)   + timing: linear
 *   11.67 % → full size (hold ends at 0.7/6 s)       + timing: cubic-bezier(0.7,0,0.3,1)
 *   16.67 % → edge (flip-out ends at 1.0/6 s)
 *   16.68 % → opacity 0 (hidden for rest of cycle)
 */
export const portalFlip = {
	'0%': {
		transform: 'scaleX(0) scaleY(0.6)',
		opacity: 0,
	},
	'0.01%': {
		transform: 'scaleX(0) scaleY(0.6)',
		opacity: 1,
		animationTimingFunction: 'cubic-bezier(0.7, 0, 0.3, 1)',
	},
	'5%': {
		transform: 'scaleX(1) scaleY(1)',
		opacity: 1,
		animationTimingFunction: 'linear',
	},
	'11.67%': {
		transform: 'scaleX(1) scaleY(1)',
		opacity: 1,
		animationTimingFunction: 'cubic-bezier(0.7, 0, 0.3, 1)',
	},
	'16.67%': {
		transform: 'scaleX(0) scaleY(0.6)',
		opacity: 1,
	},
	'16.68%': {
		transform: 'scaleX(0) scaleY(0.6)',
		opacity: 0,
	},
	'100%': {
		transform: 'scaleX(0) scaleY(0.6)',
		opacity: 0,
	},
};

export const heroSectionStyles = css({
	position: 'relative',
	width: '100%',
	height: '[620px]',
	overflow: 'hidden',
	_mobile: { height: '[507px]' },
});

export const heroBgImageStyles = css({
	position: 'absolute',
	top: '[-0.1%]',
	left: '[-0.04%]',
	width: '[101.38%]',
	height: '[118.29%]',
	objectFit: 'cover',
	opacity: '[0.8]',
	pointerEvents: 'none',
	userSelect: 'none',
	_mobile: {
		top: '0',
		left: '0',
		width: '100%',
		height: '100%',
		opacity: '1',
	},
});

export const heroContentStyles = css({
	position: 'absolute',
	top: '[144px]',
	left: '0',
	right: '0',
	display: 'flex',
	justifyContent: 'center',
	_mobile: { top: '[78px]' },
});

export const contentStackStyles = css({
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	textAlign: 'center',
	gap: 'space.24',
	width: '[665px]',
	_mobile: { gap: 'space.12', width: '[329px]' },
});

export const fourOFourRowStyles = css({
	display: 'flex',
	alignItems: 'center',
	gap: 'space.16',
	height: '[125px]',
	_mobile: { gap: 'space.10', height: 'space.80' },
});

export const errorDigitStyles = css({
	fontFamily: 'font.family.hd',
	fontWeight: 'font.weight.700',
	fontStyle: 'normal',
	fontSize: '[160px]',
	lineHeight: '[192px]',
	letterSpacing: '[2px]',
	background:
		'[linear-gradient(to bottom, #ffffff 26.442%, #c9e6f7 79.808%)]',
	WebkitTextFillColor: 'transparent',
	margin: '0',
	flexShrink: '0',
	_mobile: {
		fontSize: '[102px]',
		lineHeight: '[123px]',
		letterSpacing: 'ls.10',
	},
});

export const portalWrapperStyles = css({
	position: 'relative',
	width: '[126px]',
	height: '[157px]',
	flexShrink: '0',
	_mobile: { width: '[81px]', height: 'space.80' },
});

export const heroSubtitleStyles = css({
	textStyle: 'heading.large',
	color: 'core.black.a80',
	width: '[495px]',
	margin: '0',
	_mobile: {
		textStyle: 'heading.small',
		width: '[267px]',
	},
});

export const portalFrameStyles = css({
	position: 'absolute',
	inset: '0',
	width: '100%',
	height: '100%',
	pointerEvents: 'none',
	userSelect: 'none',
	willChange: '[transform, opacity]',
	animation: 'portalFlip 6s linear infinite',
	animationFillMode: 'backwards',
	'& picture': {
		display: 'block',
		width: '100%',
		height: '100%',
	},
});

export const portalFrameImageStyles = css({
	width: '100%',
	height: '100%',
	objectFit: 'contain',
});
