// eslint-disable-next-line no-restricted-imports
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { getRemValuesForStyling } from 'Utils/stylingUtils';

import TYPE_LABELS from 'Static/typography/labels';

export const BookingBoxWrapper = styled.div`
	width: 32%;
`;

export const BookingWrapper = styled.div<{
	isDesktop: boolean;
	ctaEnabled: boolean;
	isExperiment?: boolean;
}>`
	width: ${({ isDesktop, isExperiment }) =>
		isDesktop ? (isExperiment ? `50%` : `66%`) : `100%`};
	flex-shrink: 0;
	${({ isDesktop, ctaEnabled }) =>
		!isDesktop &&
		ctaEnabled &&
		getRemValuesForStyling({ 'margin-bottom': 92 })}
`;

export const ButtonWrapper = styled.div<{
	$isDesktop: boolean;
	$ctaEnabled: boolean;
	$maxWidth?: string;
}>`
	margin-top: 2rem;
	max-width: ${({ $maxWidth }) => $maxWidth};
	${({ $isDesktop }) =>
		!$isDesktop
			? `${getRemValuesForStyling({
					'margin-top': 16,
					'margin-bottom': 12,
					'margin-left': 24,
					'margin-right': 24,
			  })}`
			: ``}
	${({ $ctaEnabled, $isDesktop }) =>
		$ctaEnabled && !$isDesktop
			? `position:fixed;bottom:0;width:100%;left:0;background-color:#fff;margin:0;${getRemValuesForStyling(
					{
						'padding-top': 16,
						'padding-bottom': 12,
						'padding-left': 24,
						'padding-right': 24,
					},
			  )}box-shadow:0px -2px 12px rgba(84, 84, 84, 0.1);`
			: ``}
`;

export const ModalCTASectionWrapper = styled.div<{
	isDesktop?: boolean;
	addPadding?: boolean;
	gap?: any;
}>`
	display: flex;
	flex-direction: column;
	gap: ${({ gap }) => gap ?? '0.625rem'};
	justify-content: space-between;
	${({ isDesktop, addPadding }) =>
		addPadding && isDesktop
			? getRemValuesForStyling(
					{
						'padding-left': 24,
						'padding-right': 24,
						'padding-bottom': 24,
					},
					isDesktop,
			  )
			: ''}
`;

export const ModalCTAWrapper = styled.div`
	&:only-child {
		width: 100%;
		max-width: none;
	}
`;

export const ModalCTAButtonWrapper = styled.div<{ marginBottom?: string }>`
	width: 100%;
	margin-bottom: ${({ marginBottom }) => marginBottom};
`;

export const ExperimentalCTAWrapper = styled.div`
	display: flex;
	flex-direction: row-reverse;
	gap: 0.5rem;
	margin-top: 0.75rem;
`;

export const ReleaseModalWrapper = styled.div`
	${({
		// @ts-expect-error TS(2339): Property 'isDesktop' does not exist on type
		isDesktop,
	}) =>
		!isDesktop
			? `
    padding:1.5rem;
    h3{
        ${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
        padding-bottom:0.5rem;
        margin-bottom:1.5rem;
        border-bottom:1px solid #e2e2e2;
    }
    p{
        ${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
        margin-bottom:1rem;
    }
    `
			: `${getRemValuesForStyling(
					{ padding: 24, 'margin-bottom': 24 },
					isDesktop,
			  )}`}
`;
