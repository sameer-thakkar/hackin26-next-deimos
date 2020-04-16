import React from 'react';
import PropTypes from 'prop-types';
import { strings } from 'Constants/strings';
import {
	getBaseHostName,
	showTermsSection,
	showUserSubscriptionCheckbox,
} from 'Utils/hostUtils';
import Conditional from 'Components/core/common/conditional';
import Checkbox from 'Components/common/checkbox';
import StringUtils from 'Utils/stringUtils';
import TermsSection from 'Components/common/termsSection';
import PlatformUtils from 'Utils/platformUtils';

const CheckoutFootnote = ({ host, checkboxState, onCheckboxToggle }) => (
	<React.Fragment>
		<Conditional
			if={
				PlatformUtils.isDesktop() &&
				(showUserSubscriptionCheckbox({ host }) ||
					showTermsSection({ host }))
			}
		>
			<hr className='border-chalk mt-4' />
		</Conditional>
		<Conditional if={showUserSubscriptionCheckbox({ host })}>
			<Checkbox
				text={strings.formatString(
					strings.CHECKOUT_PAGE.SUBSCRIBE_CHECKBOX,
					StringUtils.capitalizeFirstLetter(
						getBaseHostName({ host }),
					),
				)}
				checked={checkboxState}
				onToggle={onCheckboxToggle}
			/>
		</Conditional>
		<Conditional if={showTermsSection({ host })}>
			<TermsSection host={host} />
		</Conditional>
	</React.Fragment>
);

CheckoutFootnote.propTypes = {
	host: PropTypes.string.isRequired,
	checkboxState: PropTypes.bool.isRequired,
	onCheckboxToggle: PropTypes.func.isRequired,
};

export default CheckoutFootnote;
