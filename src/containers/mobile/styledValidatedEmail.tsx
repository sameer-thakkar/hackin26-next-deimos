/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { Tickets } from 'Assets/svg/checkout/ticket';

import { useDelay } from 'Hooks/useDelay';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const EmailValueContainer = styled.div<{ $renderEl: boolean }>`
	padding: 0.5rem 0.75rem;
	padding-right: 2.25rem;
	background-color: ${colors.FADED_GREEN};
	border: 1px solid ${colors.SOOTHING_GREEN};
	border-radius: 8px;
	text-align: left;
	color: ${colors.GREEN_3};
	position: relative;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	opacity: ${({ $renderEl }) => ($renderEl ? '1' : '0')};
	transition: opacity 250ms ease-in;

	& > span {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
	}

	& > .icon-container {
		position: absolute;
		bottom: 0;
		right: 0;
	}
`;

export const StyledValidatedEmail = ({
	emailValue,
}: {
	emailValue: string;
}) => {
	const intl = useIntlAdapter();
	const animate = useDelay(50);
	const emailTemplate = intl.getTemplate(
		'MWEB_CHECKOUT_PAGE.EMAIL_DESTINATION',
	);
	const [emailPrefix, emailSuffix = ''] = emailTemplate.split('{0}');

	return (
		<EmailValueContainer $renderEl={animate}>
			{emailPrefix}
			<span>{emailValue}</span>
			{emailSuffix}
			<div className='icon-container'>
				<Tickets />
			</div>
		</EmailValueContainer>
	);
};
