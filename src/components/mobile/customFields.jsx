import React from 'react';
import withCookies from 'HOC/withCookies';
import CustomFieldsBase from '../common/customFields';
import LSpan from '../common/localizedTags/localizedSpan';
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
							<LSpan>{strings.PMPCMN_GUESTS}</LSpan>
						</div>
					) : null}
					{remainingCustomerFieldsForm}
				</div>
			</div>
		);
	}
}

export default withCookies(CustomFields);
