import { Button, Text } from '@headout/eevee';
import { DraggableBottomSheet } from '@headout/espeon/components/common/DraggableBottomSheet';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { collectionDescriptionSwipesheetRecipe } from './styles';
import type { TCollectionDescriptionSwipesheet } from './types';

const CollectionDescriptionSwipesheet = ({
	label,
	description,
	onClose,
	onCtaClick,
}: TCollectionDescriptionSwipesheet) => {
	const intl = useIntlAdapter();
	const styles = collectionDescriptionSwipesheetRecipe();

	return (
		<div className={styles.root}>
			<DraggableBottomSheet
				sheetHeight='auto'
				isOverHeader
				onCloseCompletion={onClose}
			>
				<div className={styles.header}>
					<Text
						as='h2'
						textStyle='heading.small'
						color='semantic.text.grey.1'
					>
						{label}
					</Text>

					<Button
						as='button'
						size='small'
						icon={<CloseIcon />}
						whiteSpace={'nowrap'}
						// @ts-ignore
						btnType='transparent'
						onClick={onClose}
						className={styles.closeButton}
					/>
				</div>

				<div className={styles.content}>
					<Text
						as='p'
						textStyle='para.medium'
						color='semantic.text.grey.2'
					>
						{description}
					</Text>
				</div>

				<div className={styles.footer}>
					<div className={styles.footerBlock}>
						<Button
							as='button'
							size='medium'
							btnType='primary'
							primaryText={intl.t('CPEX_VIEW_ALL')}
							onClick={() => {
								onClose();
								onCtaClick();
							}}
						/>
					</div>
				</div>
			</DraggableBottomSheet>
		</div>
	);
};

export default CollectionDescriptionSwipesheet;
