import React from 'react';
import PropTypes from 'prop-types';
import FormInputs from './helpPageFormInputs';
import FormRadios from '../../common/helpPage/helpPageFormRadios';
import { DownNoTailArrowSvg } from 'Assets/svg/tourListPage';

const UserForm = props => {
	const {
		handleSubmit,
		bookingIdExists,
		handleHelperLineClick,
		error,
		userValidated,
		handleRadioClick,
		selectedFlow,
		submitButtonText,
		helperLineText,
		handleBlur,
		email,
		bookingId,
		handleInputChange,
	} = props;
	return (
		<>
			{userValidated ? (
				<FormRadios
					handleRadioClick={e => handleRadioClick(e)}
					checkedRadio={selectedFlow}
				/>
			) : (
				<FormInputs
					error={error}
					handleInputChange={(value, component) =>
						handleInputChange(value, component)
					}
					handleBlur={component => handleBlur(component)}
					bookingIdExists={bookingIdExists}
					email={email}
					bookingId={bookingId}
				/>
			)}
			<div className={`help-form-btn-wrapper`}>
				<button
					className={`modify-booking-cta ${
						userValidated ? `mt-32` : `mt-56`
					}`}
					onClick={handleSubmit}
				>
					{submitButtonText}
				</button>
				<button
					className='modify-booking-line-cta'
					onClick={handleHelperLineClick}
				>
					{helperLineText}
				</button>
			</div>
		</>
	);
};

UserForm.propTypes = {
	handleBlur: PropTypes.func,
	handleSubmit: PropTypes.func,
	error: PropTypes.object,
	bookingIdExists: PropTypes.bool,
	handleHelperLineClick: PropTypes.func,
	userValidated: PropTypes.bool,
	handleRadioClick: PropTypes.func,
	selectedFlow: PropTypes.string,
	submitButtonText: PropTypes.string,
	helperLineText: PropTypes.string,
	email: PropTypes.string,
	bookingId: PropTypes.string,
	handleInputChange: PropTypes.func,
};

const Form = props => {
	const { userNeedsHelp, errorMessage, handleHappyToHelpClick } = props;
	return (
		<section className='help-form-wrapper'>
			<div className={`form-wrapper`}>
				<section className='help-page-heading'>
					<h2>Hi, have an existing reservation?</h2>
					<span className='error-message'>{errorMessage}</span>
				</section>
				{userNeedsHelp ? (
					<UserForm {...props} />
				) : (
					<button
						className={`modify-booking-line-cta bold-line-cta`}
						onClick={handleHappyToHelpClick}
					>
						{`We're happy to help`}
						<DownNoTailArrowSvg />
					</button>
				)}
			</div>
		</section>
	);
};

Form.propTypes = {
	errorMessage: PropTypes.string,
	userNeedsHelp: PropTypes.bool,
	handleHappyToHelpClick: PropTypes.func,
};

export default Form;
