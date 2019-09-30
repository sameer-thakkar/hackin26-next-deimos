import React from 'react';
import { withCookies } from 'react-cookie';
import CustomFieldsBase from '../common/customFields';
import { strings } from 'Constants/strings';
import LSpan from '../core/common/localizedTags/localizedSpan';

class CustomFields extends CustomFieldsBase {
	render() {
		const primaryCustomerFieldsForm = this.getPrimaryCustomerFieldsForm();
		const remainingCustomerFieldsForm = this.getRemainingCustomerFieldsForm();
		return (
			<div>
				<form>
					<div className='user-details-wrapper'>
						{primaryCustomerFieldsForm}
					</div>
					<div className='user-details-wrapper'>
						{remainingCustomerFieldsForm ? (
							<div className='user-details-header sub-header'>
								<LSpan>{strings.CP_GUEST_DETAILS}</LSpan>
							</div>
						) : null}
						{remainingCustomerFieldsForm}
					</div>
				</form>
			</div>
		);
	}
}

export default withCookies(CustomFields);
