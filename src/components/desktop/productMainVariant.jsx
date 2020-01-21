import React from 'react';
import { browserHistory } from 'react-router';
import ProductMainVariantBase from '../common/productMainVariant';
import VariantTimeSelection from './variantTimeSelection';
import DatePickerSmall from '../common/datePickerSmall';
import DateUtils from 'Utils/dateUtils';
import EmbedSvg from '../core/common/embedSVG';
import FilterTime from './filterTime';
import Logo from 'Containers/common/logo';

class ProductMainVariant extends ProductMainVariantBase {
	svg = require('../../../static/svg/booking-page.svg');

	componentDidMount() {
		super.componentDidMount();

		// deselect time only for variant flow, only in desktop
		this.props.onTimeChange(null);
	}

	onGoBackClicked = () => {
		browserHistory.goBack();
	};

	render() {
		const {
			product,
			pricing,
			onTimeChange,
			booking,
			seatSVG,
			availableSeatsMap,
		} = this.props;
		const { selectedDate, selectedTime } = booking;
		const { name } = product;
		const { seatingChartUpload } = pricing;
		return (
			<div className='product-booking-wrapper'>
				<div className='booking-page-header'>
					<img
						className='product-image-top-banner'
						role='presentation'
						src={this.getProductImage()}
					/>
					<div className='booking-slot'>
						<div className='booking-slot-left'>
							<Logo clickUrl='/' />
							<div
								className='product-name-wrapper'
								onClick={this.onGoBackClicked}
							>
								<EmbedSvg
									className='go-back'
									path={this.svg}
									symbolID='long-right-arrow'
								/>
								<h1 className='product-name'>{name}</h1>
							</div>
							<div className='selected-date-wrapper'>
								{' '}
								{/* Note: Disbale date edit for Flexi Non Flexi split */}
								<span className='selected-date'>
									{DateUtils.format(
										DateUtils.localDateToJsDate(
											selectedDate,
										),
										'dddd, mmmm d',
									)}
								</span>
								{/* <EmbedSvg className='booking-slot-date-edit' path={this.svg} symbolID='pencil-edit' /> */}
							</div>
						</div>
						<div className='booking-slot-right'>
							<div className='booking-slot-date'>
								<DatePickerSmall
									className='half'
									selectedDate={selectedDate}
									pricing={pricing}
									onDateChange={this.onDateChange}
								/>
							</div>
							<div className='booking-slot-time'>
								<FilterTime
									pricing={pricing}
									date={selectedDate}
									onTimeChange={onTimeChange}
									filteredTime={selectedTime}
								/>
							</div>
						</div>
					</div>
				</div>
				<div className='product-page-wrapper product-page-variant-wrapper'>
					{seatingChartUpload ? (
						<div className='product-booking-inner'>
							<div className='content-wrapper'>
								<VariantTimeSelection
									seatSVG={seatSVG}
									pricing={pricing}
									product={product}
									date={selectedDate}
									filteredTime={selectedTime}
									onTimeChange={this.onTimeChange}
									onSlotChange={this.onSlotChange}
									availableSeatsMap={availableSeatsMap}
								/>
							</div>
						</div>
					) : (
						<div className='product-booking-inner'>
							<div className='content-wrapper'>
								<VariantTimeSelection
									product={product}
									pricing={pricing}
									date={selectedDate}
									filteredTime={selectedTime}
									onTimeChange={this.onTimeChange}
									onSlotChange={this.onSlotChange}
									availableSeatsMap={availableSeatsMap}
								/>
							</div>
						</div>
					)}
				</div>
			</div>
		);
	}
}

export default ProductMainVariant;
