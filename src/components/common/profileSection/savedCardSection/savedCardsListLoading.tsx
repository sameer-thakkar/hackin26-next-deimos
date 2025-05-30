import { css } from '@headout/pixie/css';

const skeletonCardItemStyles = css({
	width: '50px',
	height: '31px',
	borderRadius: 'radius.6',
	backgroundColor: '#F2F2F2',
});

const skeletonCardInfoWrapperStyles = {
	container: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.6',
	}),
	firstRow: css({
		width: '111px',
		height: '14px',
		borderRadius: 'radius.12',
		backgroundColor: '#F2F2F2',
	}),
	secondRow: css({
		width: '111px',
		height: '10px',
		borderRadius: 'radius.12',
		backgroundColor: '#F2F2F2',
	}),
};

const skeletonDeleteIconStyles = css({
	height: '14px',
	width: '21px',
	borderRadius: 'radius.2',
	backgroundColor: '#F2F2F2',
});

const savedCardsListStyles = {
	listContainer: css({
		display: 'flex',
		flexDirection: 'column',
		gap: 'space.12',
	}),
	cardItem: css({
		borderWidth: '1px',
		borderColor: 'semantic.surface.light.grey.3',
		borderRadius: 'radius.12',
		padding: 'space.12',
		display: 'flex',
		gap: 'space.12',
		justifyContent: 'space-between',
		alignItems: 'center',
	}),
	cardInfoWrapper: css({
		display: 'flex',
		gap: 'space.12',
		alignItems: 'center',
	}),
};

export interface SavedCardsListLoadingProps {
	length?: number;
}

export const SavedCardsListLoading = ({
	length = 3,
}: SavedCardsListLoadingProps) => {
	return (
		<div
			className={savedCardsListStyles.listContainer}
			data-qa-marker='saved-card-list-loading-indicator'
		>
			{Array.from({ length }, (_, index) => (
				<div
					key={index}
					className={savedCardsListStyles.cardItem}
					data-qa-marker={`saved-card-loading-item-${index}`}
				>
					<div className={savedCardsListStyles.cardInfoWrapper}>
						<div className={skeletonCardItemStyles} />
						<div
							className={skeletonCardInfoWrapperStyles.container}
						>
							<div
								className={
									skeletonCardInfoWrapperStyles.firstRow
								}
							/>
							<div
								className={
									skeletonCardInfoWrapperStyles.secondRow
								}
							/>
						</div>
					</div>
					<div className={skeletonDeleteIconStyles} />
				</div>
			))}
		</div>
	);
};
