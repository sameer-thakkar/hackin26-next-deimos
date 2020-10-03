import React from 'react';
import Router from 'next/router';
import ProductMainVariantBase from '../common/productMainVariant';
import VariantTimeSelection from './variantTimeSelection';
import DatePickerSmall from '../common/datePickerSmall';
import { format, localDateToJsDate } from 'Utils/dateUtils';
import FilterTime from './filterTime';
import Logo from 'Containers/common/logo';
import { LongRightArrowSvg } from 'Assets/svg/bookingPage';

class ProductMainVariant extends ProductMainVariantBase {
	componentDidMount() {
		super.componentDidMount();

		// deselect time only for variant flow, only in desktop
		this.props.onTimeChange(null);
	}

	onGoBackClicked = () => {
		Router.back();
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
								<LongRightArrowSvg className='go-back' />
								<h1 className='product-name'>{name}</h1>
							</div>
							<div className='selected-date-wrapper'>
								{' '}
								{/* Note: Disbale date edit for Flexi Non Flexi split */}
								<span className='selected-date'>
									{format(
										localDateToJsDate(selectedDate),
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
