import { useState } from 'react';

import { Modal } from '@headout/espeon/components/modals/Modal';

import LinkCTA from 'Components/common/linkCTA';

import { trackEvent } from 'Utils/analytics';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS } from 'Constants/analytics';

import { DeleteConfirmationContent } from './components/deleteConfirmationContent';
import { DeleteErrorContainer } from './components/deleteError';
import { DeleteLoadingContainer } from './components/deleteLoader';
import { DeleteSuccessContainer } from './components/deleteSuccess';
import {
	DELETE_ACCOUNT_ARIA_LABEL,
	EMPTY_MODAL_TITLE,
	QA_MARKERS,
} from './constants';
import {
	containerStyles,
	deleteModalContentStyles,
	deleteModalHeaderStyles,
	modalContentContainerStyles,
} from './styles';

export enum DELETE_ACCOUNT_MODAL_TYPE {
	INITIAL = 'INITIAL',
	CONFIRMATION = 'CONFIRMATION',
	LOADING = 'LOADING',
	SUCCESS = 'SUCCESS',
	ERROR = 'ERROR',
}

export const DeleteAccountSection = () => {
	const intl = useIntlAdapter();
	const [isOpen, setIsOpen] = useState(false);
	const [viewState, setViewState] = useState<DELETE_ACCOUNT_MODAL_TYPE>(
		DELETE_ACCOUNT_MODAL_TYPE.INITIAL,
	);
	const [isAnimating, setIsAnimating] = useState(false);

	const onDeleteAccount = () => {
		setViewState(DELETE_ACCOUNT_MODAL_TYPE.CONFIRMATION);
		setIsOpen(true);
		trackEvent({
			eventName: ANALYTICS_EVENTS.USER_PROFILE.DELETE_ACCOUNT,
		});
	};

	const onCloseModal = () => {
		setViewState(DELETE_ACCOUNT_MODAL_TYPE.INITIAL);
	};

	const handleCloseModal = () => {
		setIsOpen(false);
		onCloseModal();
	};

	const handleOpenChange = (open: boolean) => {
		if (!open) handleCloseModal();
	};

	const handleStateChange = (newState: DELETE_ACCOUNT_MODAL_TYPE) => {
		setIsAnimating(true);
		setTimeout(() => {
			setViewState(newState);
			setIsAnimating(false);
		}, 300);
	};

	return (
		<>
			<LinkCTA
				as='button'
				size='regular'
				text={intl.t('DELETE_ACCOUNT')}
				onClick={onDeleteAccount}
				aria-label={DELETE_ACCOUNT_ARIA_LABEL}
				className='item-link account-item'
				underline={false}
				data-qa-marker={QA_MARKERS.DELETE_ACCOUNT_BUTTON}
			/>
			<Modal
				open={isOpen}
				onOpenChange={handleOpenChange}
				closeOnOverlayClick={
					viewState === DELETE_ACCOUNT_MODAL_TYPE.CONFIRMATION
				}
				contentClassName={deleteModalContentStyles}
				dataTestId={QA_MARKERS.DELETE_ACCOUNT_MODAL}
				title={EMPTY_MODAL_TITLE}
				header={{
					size: 'small',
					className: deleteModalHeaderStyles,
				}}
			>
				<div className={modalContentContainerStyles}>
					{viewState === DELETE_ACCOUNT_MODAL_TYPE.CONFIRMATION && (
						<div
							className={`${
								isAnimating ? 'animate-out' : 'animate-in'
							}`}
							data-qa-marker={QA_MARKERS.CONFIRMATION}
						>
							<DeleteConfirmationContent
								onClose={handleCloseModal}
								onStateChange={handleStateChange}
							/>
						</div>
					)}
					{viewState === DELETE_ACCOUNT_MODAL_TYPE.LOADING && (
						<div
							className={`${containerStyles} ${
								isAnimating ? 'animate-out' : 'animate-in'
							}`}
							data-qa-marker={QA_MARKERS.LOADING}
						>
							<DeleteLoadingContainer />
						</div>
					)}
					{viewState === DELETE_ACCOUNT_MODAL_TYPE.SUCCESS && (
						<div
							className={`${
								isAnimating ? 'animate-out' : 'animate-in'
							}`}
							data-qa-marker={QA_MARKERS.SUCCESS}
						>
							<DeleteSuccessContainer
								onClose={handleCloseModal}
							/>
						</div>
					)}
					{viewState === DELETE_ACCOUNT_MODAL_TYPE.ERROR && (
						<div
							className={`${containerStyles} ${
								isAnimating ? 'animate-out' : 'animate-in'
							}`}
							data-qa-marker={QA_MARKERS.ERROR}
						>
							<DeleteErrorContainer onClose={handleCloseModal} />
						</div>
					)}
				</div>
			</Modal>
		</>
	);
};
