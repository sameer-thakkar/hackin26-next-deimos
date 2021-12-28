import React from 'react';
import styled from 'styled-components';

/* Utils */
import PlatformUtils from 'Utils/platformUtils';

/* Components */
import Modal from 'Components/common/modal';
import PageLoader from './pageLoader';

/* Colors */
import colors from 'Static/typography/colors';

const ModalWrapper = styled.div`
	.calendar-modal-container {
		align-items: flex-start;
	}

	.calendar-content-wrapper {
		min-width: auto;
		min-height: auto;
		box-shadow: none;
		background: none;
		margin-top: 16.8rem;
	}
`;

const CalendarLoaderView = styled.div`
	background: ${colors.WHITE};
	border-radius: 0.8rem;
	box-shadow: 0px 0px 1px rgba(0, 0, 0, 0.1), 0px 2px 8px rgba(0, 0, 0, 0.1);
	border: 1px solid ${colors.GREY['EB']};
	min-width: 24rem;
	width: 100%;

	.page-loader {
		height: ${({ isSvg }) => (isSvg ? 'calc(100vh - 5.6rem)' : '24rem')};
		border-radius: 0.8rem;
	}

	@media (max-width: 768px) {
		max-width: 100%;
	}
`;

const CalendarLoader = ({ wrapperClass, isSvg, onClose, ...props }) => {
	const isDesktop = PlatformUtils.isDesktop();

	return isDesktop ? (
		<ModalWrapper>
			<Modal
				open={true}
				containerClassName={'calendar-modal-container'}
				contentClassName={'calendar-content-wrapper'}
				onRequestClose={onClose}
			>
				<CalendarLoaderView
					isSvg={isSvg}
					className={wrapperClass}
					{...props}
				>
					<PageLoader />
				</CalendarLoaderView>
			</Modal>
		</ModalWrapper>
	) : (
		<CalendarLoaderView isSvg={isSvg} className={wrapperClass} {...props}>
			<PageLoader />
		</CalendarLoaderView>
	);
};

export default CalendarLoader;
