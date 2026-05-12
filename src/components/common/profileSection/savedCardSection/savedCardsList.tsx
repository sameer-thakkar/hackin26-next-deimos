import { useEffect, useRef, useState } from 'react';
import classNames from 'classnames';
import type { TSavedCard } from 'src/types/pricing';

import IconAer from '@headout/aer/src/atoms/Icon';
import { Icon } from '@headout/eevee';
import DeleteSvg from '@headout/onix/web/ui/stroke/Trashcan';
import { css } from '@headout/pixie/css';

import { CardDetails } from 'Components/common/paymentMethods/savedCardSelection';
import { DeleteSavedCardModal } from 'Components/common/profileSection/savedCardSection/deleteSavedCard/deleteSavedCardModal';

import { useDeleteSavedCard } from 'Hooks/payment/useDeleteSavedCard';
import { useGetSavedCards } from 'Hooks/payment/useGetSavedCards';
import { getBrandIcon } from 'Utils/cardUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

const listContainerStyles = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.12',
	position: 'relative',
});

export const SavedCardsList = () => {
	const { savedCards, refetch } = useGetSavedCards();

	return (
		<div
			className={listContainerStyles}
			data-qa-marker='saved-cards-list-container'
		>
			{savedCards?.map((card: TSavedCard) => (
				<CreditCardItem key={card.id} card={card} onDelete={refetch} />
			))}
		</div>
	);
};

const cardItemStyles = {
	cardItem: css({
		position: 'relative',
		overflow: 'hidden',
		height: 'auto',
		opacity: '1',
		transition: 'all 0.5s ease',
	}),
	cardItemWithNotification: css({
		height: '3.75rem',
	}),
	cardItemRemoving: css({
		height: '0',
		opacity: '0',
		marginBottom: '-12px',
	}),
};

const notificationStyles = {
	notificationBase: css({
		borderWidth: '1px',
		borderColor: 'semantic.surface.light.success.2',
		borderRadius: 'radius.12',
		background: 'semantic.surface.light.success.1',
		color: 'semantic.text.positive',
		padding: 'space.12',
		position: 'absolute',
		top: '0',
		left: '0',
		width: '100%',
		height: '3.75rem',
		display: 'flex',
		alignItems: 'center',
		textStyle: 'heading.small',
		zIndex: '1',
		transform: 'translateX(100%)',
		transition: 'transform 0.3s ease',
	}),
	notificationVisible: css({
		transform: 'translateX(0)',
	}),
};

const cardSlideStyles = {
	cardSlideItem: css({
		borderWidth: '1px',
		borderColor: 'semantic.surface.light.grey.3',
		borderRadius: 'radius.12',
		padding: 'space.12',
		display: 'flex',
		gap: 'space.12',
		justifyContent: 'space-between',
		alignItems: 'center',
		position: 'relative',
		zIndex: '2',
		transform: 'translateX(0)',
		transition: 'transform 0.3s ease',
	}),
	cardSlideLeft: css({
		transform: 'translateX(-100%)',
	}),
};

const cardInfoWrapperStyles = {
	cardInfoWrapper: css({
		display: 'flex',
		gap: 'space.12',
		alignItems: 'center',
	}),
	cardIconContainer: css({
		borderWidth: '1px',
		borderColor: 'semantic.surface.light.grey.3',
		borderRadius: 'radius.4',
		height: '32px',
		width: '48px',
		minWidth: '48px',
		minHeight: '32px',
		maxWidth: '48px',
		maxHeight: '32px',
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
	}),
};

const deleteButtonStyles = {
	deleteButtonContainer: css({
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		width: '1.75rem',
		height: '1.75rem',
		borderRadius: '50%',
		backgroundColor: 'core.warningred.100',
		minWidth: '1.75rem',
		minHeight: '1.75rem',
		_hover: {
			borderWidth: '1px',
			borderColor: 'semantic.icon.error',
		},
	}),
	deleteIcon: css({
		cursor: 'pointer',
		color: 'semantic.icon.error',
	}),
};

type TCreditCardITem = {
	card: TSavedCard;
	onDelete: () => void;
};

const CreditCardItem = ({ card, onDelete }: TCreditCardITem) => {
	const intl = useIntlAdapter();
	const [isDeletingAnimation, setIsDeletingAnimation] = useState(false);
	const [isRemovingAnimation, setIsRemovingAnimation] = useState(false);
	const [showDeleteModal, setShowDeleteModal] = useState(false);
	const [deleteCard, setDeleteCard] = useState<TSavedCard | null>(null);
	const {
		isDeleting,
		deleteCard: deleteCardFromApi,
		isDeleted: isCardDeleted,
	} = useDeleteSavedCard();
	const timeoutRefs = useRef<{
		deleteTimeout?: NodeJS.Timeout;
		removeTimeout?: NodeJS.Timeout;
	}>({});

	const handleDelete = () => {
		setIsDeletingAnimation(true);

		timeoutRefs.current.deleteTimeout = setTimeout(() => {
			setIsRemovingAnimation(true);

			timeoutRefs.current.removeTimeout = setTimeout(() => {
				onDelete();
			}, 300);
		}, 2000);
	};

	useEffect(() => {
		if (isCardDeleted) {
			handleDelete();
		}
	}, [isCardDeleted]);

	useEffect(() => {
		const deleteTimeout = timeoutRefs.current.deleteTimeout;
		const removeTimeout = timeoutRefs.current.removeTimeout;

		return () => {
			if (deleteTimeout) {
				clearTimeout(deleteTimeout);
			}
			if (removeTimeout) {
				clearTimeout(removeTimeout);
			}
		};
	}, []);

	return (
		<>
			<div
				className={classNames(
					cardItemStyles.cardItem,
					isDeletingAnimation && !isRemovingAnimation
						? cardItemStyles.cardItemWithNotification
						: '',
					isRemovingAnimation ? cardItemStyles.cardItemRemoving : '',
				)}
				data-qa-marker={`saved-card-item-${card.id}`}
			>
				{/* Notification */}
				<div
					className={classNames(
						notificationStyles.notificationBase,
						isDeletingAnimation
							? notificationStyles.notificationVisible
							: '',
					)}
					data-qa-marker='saved-card-delete-notification'
				>
					{intl.t(
						'SAVED_CARDS.DELETE_SAVED_CARD.SUCCESS_TOAST_MESSAGE',
					)}
				</div>
				{/* Card */}
				<div
					className={classNames(
						cardSlideStyles.cardSlideItem,
						isDeletingAnimation
							? cardSlideStyles.cardSlideLeft
							: '',
					)}
				>
					<div className={cardInfoWrapperStyles.cardInfoWrapper}>
						<div
							className={cardInfoWrapperStyles.cardIconContainer}
							data-qa-marker='saved-card-icon'
						>
							<IconAer
								height={16}
								src={getBrandIcon(card.cardScheme)}
								ariaLabel={card.cardScheme}
							/>
						</div>
						<CardDetails
							displayName={card.displayName}
							lastFourDigits={card.lastFourDigits}
							expiryMonth={card.expiryMonth}
							expiryYear={card.expiryYear}
							cardScheme={card.cardScheme}
							isMobile={true}
							area={'profile'}
						/>
					</div>
					<div
						className={deleteButtonStyles.deleteButtonContainer}
						data-qa-marker='saved-card-delete-button'
					>
						<Icon
							width={16}
							height={16}
							svg={DeleteSvg}
							ariaLabel='Delete'
							className={deleteButtonStyles.deleteIcon}
							onClick={() => {
								setShowDeleteModal(true);
								setDeleteCard(card);
							}}
						/>
					</div>
				</div>
			</div>
			<DeleteSavedCardModal
				showModal={showDeleteModal && !!deleteCard?.id}
				closeModal={() => setShowDeleteModal(false)}
				deleteCard={deleteCard}
				isDeleting={isDeleting}
				deleteCardFromApi={deleteCardFromApi}
			/>
		</>
	);
};
