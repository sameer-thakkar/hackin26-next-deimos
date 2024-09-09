import { useDispatch } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { trackEvent } from 'Utils/analytics';

import { openLoginModal } from 'Actions/user';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const SignIn = styled.button`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	color: ${colors.BEACH};
	text-decoration: underline;
`;

export const ErrorWithLogin = () => {
	const dispatch = useDispatch();
	const onClickHandler = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.SIGN_IN_STEP_1,
		});
		dispatch(openLoginModal());
	};

	return (
		<>
			{strings.formatString(
				strings.SIGN_IN_TO_APPLY.message,
				<SignIn onClick={onClickHandler}>
					{strings.SIGN_IN_TO_APPLY.sign_in}
				</SignIn>,
			)}
		</>
	);
};
