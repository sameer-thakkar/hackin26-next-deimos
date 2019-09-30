import React from 'react';
import { withCookies } from 'react-cookie';
import CustomFieldsBase from 'Components/common/customFields';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

class CustomFields extends CustomFieldsBase {
	render() {
		const primaryCustomerFieldsForm = this.getPrimaryCustomerFieldsForm();
		const remainingCustomerFieldsForm = this.getRemainingCustomerFieldsForm();
		return (
			<div>
				<div className='details-wrapper'>
					{primaryCustomerFieldsForm}
					{remainingCustomerFieldsForm ? (
						<div className='user-details-header sub-header'>
							<LSpan>{strings.CP_GUEST_DETAILS}</LSpan>
						</div>
					) : null}
					{remainingCustomerFieldsForm}
				</div>
			</div>
		);
	}
}

export default withCookies(CustomFields);
