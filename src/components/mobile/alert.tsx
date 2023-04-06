import React from 'react';
import Carousel from 'nuka-carousel';

import { CrossSvg, ShieldSvg } from 'Assets/svg/productPage';

import { strings } from 'Constants/strings';

import HtmlSection from '../common/htmlSection';
import Modal from '../common/modal';

type Props = {
	info?: string;
	images?: any[];
};

type State = any;

class Alert extends React.Component<Props, State> {
	state = {
		modalActive: false,
	};

	toggleModal = () => {
		this.setState({ modalActive: !this.state.modalActive });
	};

	render() {
		const { modalActive } = this.state;
		return (
			<div className='product-alert-wrapper'>
				{modalActive ? (
					<Modal
						open={modalActive}
						onRequestClose={this.toggleModal}
						containerClassName='product-alert-modal-control'
						contentClassName='product-alert-modal-content'
					>
						<div className='close' onClick={this.toggleModal}>
							<CrossSvg />
						</div>
						<div className='product-alert-modal-wrapper'>
							<div className='images'>
								<Carousel
									renderCenterLeftControls={() => null}
									renderCenterRightControls={() => null}
								>
									{/* @ts-expect-error TS(2532): Object is possibly 'undefined'. */}
									{this.props.images.map((image, index) => {
										return (
											<img
												key={index}
												src={image}
												alt='sanitary-info'
											/>
										);
									})}
								</Carousel>
							</div>
							<div className='content'>
								<div className='title'>
									{strings.SANITARY_ALERT.TITLE}
								</div>
								<div className='info'>
									<HtmlSection
										// @ts-expect-error TS(2322): Type '{ htmlContent: string | undefined; }' is not... Remove this comment to see the full error message
										htmlContent={this.props.info}
									/>
								</div>
							</div>
						</div>
					</Modal>
				) : null}
				<div className='product-alert-icon'>
					<ShieldSvg />
				</div>
				<div className='product-alert-title'>
					{strings.SANITARY_ALERT.TITLE}
				</div>
				<div className='product-alert-description'>
					{strings.SANITARY_ALERT.DESCRIPTION}
				</div>
				<div
					className='product-alert-read-more'
					onClick={this.toggleModal}
				>
					{strings.SANITARY_ALERT.READ_MORE}
				</div>
			</div>
		);
	}
}

export default Alert;
