import React from 'react';
import PropTypes from 'prop-types';
import Carousel from 'nuka-carousel';
import EmbedSvg from 'Components/core/common/embedSVG';
import ProductPageSvgs from 'Static/svg/product-page.svg';
import Modal from '../core/common/modal';
import HtmlSection from 'Components/common/htmlSection';
import { strings } from 'Constants/strings';

class Alert extends React.Component {
	static propTypes = {
		info: PropTypes.string.isRequired,
		images: PropTypes.array.isRequired,
	};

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
							<EmbedSvg path={ProductPageSvgs} symbolID='cross' />
						</div>
						<div className='product-alert-modal-wrapper'>
							<div className='images'>
								<Carousel
									renderCenterLeftControls={() => null}
									renderCenterRightControls={() => null}
								>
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
										htmlContent={this.props.info}
									/>
								</div>
							</div>
						</div>
					</Modal>
				) : null}
				<div className='product-alert-icon'>
					<EmbedSvg path={ProductPageSvgs} symbolID='shield' />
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
