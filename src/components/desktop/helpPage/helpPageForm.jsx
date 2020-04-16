import React from 'react';
import PropTypes from 'prop-types';
import { Container, ContainerItem } from '@headout/aer';
import FormInputs from './helpPageFormInputs';
import FormRadios from '../../common/helpPage/helpPageFormRadios';

const Form = props => {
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
		errorMessage,
		handleBlur,
		email,
		bookingId,
		handleInputChange,
	} = props;
	return (
		<section className='help-form-wrapper'>
			<Container direction='col'>
				<section className='help-page-heading'>
					<h2>Hi, have an existing reservation?</h2>
					<span className='error-message'>{errorMessage}</span>
				</section>
				{userValidated ? (
					<FormRadios
						handleRadioClick={e => handleRadioClick(e)}
						checkedRadio={selectedFlow}
					/>
				) : (
					<FormInputs
						error={error}
						bookingIdExists={bookingIdExists}
						email={email}
						bookingId={bookingId}
						handleInputChange={(val, component) =>
							handleInputChange(val, component)
						}
						handleBlur={component => handleBlur(component)}
					/>
				)}
				<ContainerItem size='2'>
					<button
						className={`modify-booking-cta ${
							userValidated ? `mt-48` : `mt-56`
						}`}
						onClick={handleSubmit}
					>
						{submitButtonText}
					</button>
				</ContainerItem>
				<ContainerItem size='1'>
					<button
						className='modify-booking-line-cta'
						onClick={handleHelperLineClick}
					>
						{helperLineText}
					</button>
				</ContainerItem>
				<hr className='line-break' />
			</Container>
		</section>
	);
};

Form.propTypes = {
	handleBlur: PropTypes.func.isRequired,
	handleSubmit: PropTypes.func.isRequired,
	error: PropTypes.object.isRequired,
	bookingIdExists: PropTypes.bool.isRequired,
	handleHelperLineClick: PropTypes.func.isRequired,
	userValidated: PropTypes.bool.isRequired,
	handleRadioClick: PropTypes.func.isRequired,
	selectedFlow: PropTypes.string.isRequired,
	submitButtonText: PropTypes.string.isRequired,
	helperLineText: PropTypes.string.isRequired,
	errorMessage: PropTypes.string.isRequired,
	email: PropTypes.string.isRequired,
	bookingId: PropTypes.string.isRequired,
	handleInputChange: PropTypes.func,
};

export default Form;
