import { useDispatch } from 'react-redux';

import { Text } from '@headout/eevee';

import LinkCTA from 'Components/common/linkCTA';
import { PromoCodeText } from 'Components/common/promoCode';

import { trackEvent } from 'Utils/analytics';

import { openLoginModal } from 'Actions/user';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

export const ErrorWithLogin = () => {
	const dispatch = useDispatch();
	const onClickHandler = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.SIGN_IN_STEP_1,
		});
		dispatch(openLoginModal());
	};

	return (
		<PromoCodeText>
			<Text color={colors.WARNING_RED} className='block error-msg'>
				{strings.formatString(
					strings.SIGN_IN_TO_APPLY.message,
					<LinkCTA
						as='button'
						onClick={onClickHandler}
						text={strings.SIGN_IN_TO_APPLY.sign_in}
						linkType='destructive'
						size='small'
					/>,
				)}
			</Text>
		</PromoCodeText>
	);
};
