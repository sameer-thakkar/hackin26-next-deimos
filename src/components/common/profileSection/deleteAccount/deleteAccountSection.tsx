import { useRef, useState } from 'react';
import { useDispatch } from 'react-redux';

import { Modal, type TModalRef } from '@headout/espeon/components/common/Modal';
import { css } from '@headout/pixie/css';

import { trackEvent } from 'Utils/analytics';

import { signOut } from 'Thunks/user';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import LinkCTA from '../../linkCTA';

import { DeleteConfirmationContent } from './components/deleteConfirmationContent';
import { DeleteErrorContainer } from './components/deleteError';
import { DeleteLoadingContainer } from './components/deleteLoader';
import { DeleteSuccessContainer } from './components/deleteSuccess';

export enum DELETE_ACCOUNT_MODAL_TYPE {
	CONFIRMATION = 'CONFIRMATION',
	LOADING = 'LOADING',
	SUCCESS = 'SUCCESS',
	ERROR = 'ERROR',
}

export const DeleteAccountSection = () => {
	const modalRef = useRef<TModalRef>(null);
	const [viewState, setViewState] = useState<DELETE_ACCOUNT_MODAL_TYPE>(
		DELETE_ACCOUNT_MODAL_TYPE.CONFIRMATION,
	);
	const [isAnimating, setIsAnimating] = useState(false);
	const dispatch = useDispatch();

	const onDeleteAccount = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.USER_PROFILE.DELETE_ACCOUNT,
		});
		modalRef.current?.open();
	};

	const handleCloseModal = (isDeletionCompleted: boolean = false) => {
		modalRef.current?.close();
		setViewState(DELETE_ACCOUNT_MODAL_TYPE.CONFIRMATION);
		if (isDeletionCompleted) {
			dispatch(signOut());
		}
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
				text={strings.DELETE_ACCOUNT}
				onClick={onDeleteAccount}
				aria-label='Delete Account'
				className='item-link account-item'
				underline={false}
			/>
			<Modal
				ref={modalRef}
				headerScrollBehavior={false}
				showCloseIcon={
					viewState === DELETE_ACCOUNT_MODAL_TYPE.CONFIRMATION
				}
			>
				<div className={modalContentContainer}>
					{viewState === DELETE_ACCOUNT_MODAL_TYPE.CONFIRMATION && (
						<div
							className={`${
								isAnimating ? 'animate-out' : 'animate-in'
							}`}
						>
							<DeleteConfirmationContent
								onClose={handleCloseModal}
								onStateChange={handleStateChange}
							/>
						</div>
					)}
					{viewState === DELETE_ACCOUNT_MODAL_TYPE.LOADING && (
						<div
							className={`${container} ${
								isAnimating ? 'animate-out' : 'animate-in'
							}`}
						>
							<DeleteLoadingContainer />
						</div>
					)}
					{viewState === DELETE_ACCOUNT_MODAL_TYPE.SUCCESS && (
						<div
							className={`${
								isAnimating ? 'animate-out' : 'animate-in'
							}`}
						>
							<DeleteSuccessContainer
								onClose={handleCloseModal}
							/>
						</div>
					)}
					{viewState === DELETE_ACCOUNT_MODAL_TYPE.ERROR && (
						<div
							className={`${container} ${
								isAnimating ? 'animate-out' : 'animate-in'
							}`}
						>
							<DeleteErrorContainer onClose={handleCloseModal} />
						</div>
					)}
				</div>
			</Modal>
		</>
	);
};

const container = css({
	width: '420px',
	maxHeight: '182px',
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	justifyContent: 'center',
});

const modalContentContainer = css({
	position: 'relative',
	width: '100%',
	height: '100%',
	'& .animate-in': {
		opacity: 1,
		transform: 'scale(1)',
		transition: 'all 0.3s ease-in-out',
	},
	'& .animate-out': {
		opacity: 0,
		transform: 'scale(0.95)',
		transition: 'all 0.3s ease-in-out',
	},
});
