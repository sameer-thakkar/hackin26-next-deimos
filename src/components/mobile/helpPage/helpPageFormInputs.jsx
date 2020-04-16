import React from 'react';
import PropTypes from 'prop-types';
import { HELP_PAGE } from 'Constants/constants';

const FormInputs = props => {
	const {
		error,
		handleBlur,
		bookingIdExists,
		email,
		bookingId,
		handleInputChange,
	} = props;
	return (
		<div className={`help-page-input-wrapper`}>
			<div className={`help-page-input`}>
				<label htmlFor='helpPageInput'>Email</label>
				<input
					id='email'
					onBlur={() => handleBlur(HELP_PAGE.INPUT.EMAIL)}
					value={email}
					onChange={e =>
						handleInputChange(e.target.value, HELP_PAGE.INPUT.EMAIL)
					}
					className={error.email ? 'error' : ''}
				/>
			</div>
			{bookingIdExists && (
				<div className={`help-page-input`}>
					<label htmlFor='helpPageInput'>Booking ID</label>
					<input
						id='bookingId'
						onBlur={() => handleBlur(HELP_PAGE.INPUT.BOOKINGID)}
						placeholder='XXXX-XXX'
						value={bookingId}
						onChange={e =>
							handleInputChange(
								e.target.value,
								HELP_PAGE.INPUT.BOOKINGID,
							)
						}
					/>
				</div>
			)}
		</div>
	);
};

FormInputs.propTypes = {
	handleBlur: PropTypes.func.isRequired,
	error: PropTypes.object.isRequired,
	bookingIdExists: PropTypes.bool.isRequired,
	email: PropTypes.string.isRequired,
	bookingId: PropTypes.string.isRequired,
	handleInputChange: PropTypes.func.isRequired,
};

export default FormInputs;
