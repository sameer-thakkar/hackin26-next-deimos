import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import Modal from '../core/common/modal';
import Button from '../core/common/button';
import LocalStore from 'Utils/localStoreUtils';
import DropDownSelector from './dropDownSelector';
import { updateUserAttributes } from 'Actions/user';
import {
	LOCAL_STORAGE_VALID_RESPONSE_KEY,
	NONE_OF_ABOVE_CITY_OPTIONS,
	PERSONA,
} from 'Constants/constants';

class ConfirmationSurvey extends React.Component {
	state = {
		open: false,
	};

	componentDidMount() {
		this.citiesList = this.getCityNameList();
		this.checkResponseStatus();
	}

	onDropDownItemSelected = index => {
		const selectedCity = this.citiesList[index];
		if (selectedCity !== NONE_OF_ABOVE_CITY_OPTIONS) {
			updateUserAttributes({ homeCity: selectedCity });
		}
		this.handleClick(PERSONA.TOURIST);
	};

	getCityNameList() {
		const cityNames = [];
		this.props.citiesMap
			.toArray()
			.map(city => cityNames.push(city.get('displayName')));
		cityNames.push(NONE_OF_ABOVE_CITY_OPTIONS);
		return new List(cityNames);
	}

	getTouristButton = showCitySelectionList =>
		showCitySelectionList ? (
			<div className='city-selector-wrapper'>
				<DropDownSelector
					items={this.citiesList}
					className='city-selector'
					defaultText='I live in ...'
					defaultSelectedIndex={-1}
					onSelected={this.onDropDownItemSelected}
					onBlurExit={false}
				/>
			</div>
		) : (
			<Button
				primary={false}
				value='i am visiting'
				styleClassName='confirmation-popup-button'
				onClick={() => {
					this.handleClick(PERSONA.LOCAL);
				}}
			>
				I am visiting
			</Button>
		);

	checkResponseStatus = () => {
		const isCompleted = LocalStore.read(LOCAL_STORAGE_VALID_RESPONSE_KEY);
		if (isCompleted === 0) {
			this.setState({ open: true });
		}
	};

	handleClick = response => {
		LocalStore.write(LOCAL_STORAGE_VALID_RESPONSE_KEY, 1);
		this.setState({ open: false });
		if (response === PERSONA.LOCAL) {
			updateUserAttributes({ homeCity: this.props.cityName });
		}
	};

	citiesList = new List();

	render() {
		const { showCitySelectionList, userName, cityName } = this.props;
		return (
			<Modal
				open={this.state.open}
				contentClassName='confirmation-popup-content'
			>
				<p className='core-text-header confirmation-popup-header'>
					{userName}, your booking is done.
				</p>
				<p className='core-text confirmation-popup-text'>
					Pick one to personalize your experience and get your
					reservation details.
				</p>
				<div
					className={`${
						showCitySelectionList
							? 'confirmation-popup-button-wrapper desktop'
							: 'confirmation-popup-button-wrapper'
					}`}
				>
					<Button
						primary={false}
						value={`i live in ${cityName}`}
						styleClassName='confirmation-popup-button'
						onClick={() => {
							this.handleClick(PERSONA.LOCAL);
						}}
					>
						I live in {cityName}
					</Button>
					<p className='core-text confirmation-popup-inline-text'>
						or
					</p>
					{this.getTouristButton(showCitySelectionList)}
				</div>
			</Modal>
		);
	}
}

ConfirmationSurvey.propTypes = {
	userName: PropTypes.string.isRequired,
	cityName: PropTypes.string.isRequired,
	citiesMap: PropTypes.object.isRequired,
	showCitySelectionList: PropTypes.bool.isRequired,
};

export default ConfirmationSurvey;
