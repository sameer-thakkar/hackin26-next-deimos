import type { FC } from 'react';
import React, { useRef } from 'react';

import { Button, Icon, Radio, Swipesheet, Text } from '@headout/eevee';
import { Conditional } from '@headout/espeon/components/common/Conditional';
import ChevronDown from '@headout/onix/web/ui/chevron/stroke/ChevronDown';
import ChevronTop from '@headout/onix/web/ui/chevron/stroke/ChevronTop';
import Multiply from '@headout/onix/web/ui/symbols/stroke/Multiply';

import { SortTrigger } from 'Components/common/productListSortAndCount/components/sortOrder/components/sortTrigger';

import PlatformUtils from 'Utils/platformUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { DRAG_DOWN_THRESHOLD, SHEET_VARIANT } from './constants';
import { mobileSortSheetStyles } from './styles';
import type { TMobileSortSheetProps } from './types';

export const MobileSortSheet: FC<TMobileSortSheetProps> = ({
	open,
	setOpen,
	sortModesList,
	selectedMode,
	onModeClick,
	title = '',
	triggerLabel = '',
}) => {
	const intl = useIntlAdapter();
	const userAgent =
		typeof window !== 'undefined' ? window.navigator.userAgent : '';
	const isSafari = PlatformUtils.isSafari(userAgent);

	const styles = mobileSortSheetStyles({
		isSafari,
	});
	const contentRef = useRef<HTMLDivElement>(null);

	const handleModeSelect = (mode: (typeof sortModesList)[0]) => {
		onModeClick(mode);
		// Close the sheet after selection
		setOpen(false);
	};

	return (
		<Swipesheet.Root
			variant={SHEET_VARIANT}
			open={open}
			setOpen={setOpen}
			container={typeof document !== 'undefined' ? document.body : null}
			drag={true}
			dragDownThreshold={DRAG_DOWN_THRESHOLD}
			scrollingContainerRef={contentRef}
			closeOnTapOutside={true}
		>
			<Swipesheet.Trigger>
				<SortTrigger
					isMobile={true}
					triggerLabel={triggerLabel}
					selectedText={intl.t(selectedMode.label)}
					chevronSvg={open ? ChevronTop : ChevronDown}
				/>
			</Swipesheet.Trigger>
			<Swipesheet.Portal>
				<Swipesheet.Overlay />
				<Swipesheet.Content
					contentWrapperRef={contentRef}
					data-qa-marker='qaid-product-list-sorting-swipesheet'
				>
					<div
						className={styles.content}
						data-qa-marker='qaid-product-list-sorting-dropdown-options-container'
					>
						{/* Drag Handle */}
						<div className={styles.headerDragHandle} />

						{/* Header */}
						<div className={styles.header}>
							<Conditional if={!!title}>
								<Text
									as='h2'
									textStyle='subheading.large'
									color='semantic.text.grey.1'
								>
									{title}
								</Text>
							</Conditional>

							<Button
								as='button'
								variant='primary'
								btnType='transparent'
								size='small'
								icon={
									<Icon
										svg={Multiply}
										width={16}
										height={16}
									/>
								}
								onClick={() => setOpen(false)}
								aria-label='Close sort options'
							/>
						</div>

						{/* Radio Group */}
						<div className={styles.radioGroupRoot}>
							{sortModesList.map(mode => {
								const isSelected =
									selectedMode.value === mode.value;

								return (
									<div
										key={mode.value}
										className={styles.radioItem}
										onClick={() => handleModeSelect(mode)}
										onKeyDown={e => {
											if (
												e.key === 'Enter' ||
												e.key === ' '
											) {
												handleModeSelect(mode);
											}
										}}
										tabIndex={0}
										role='button'
									>
										<Text
											as='span'
											textStyle='ui.label.regular'
											color='semantic.text.grey.2'
										>
											{intl.t(mode.label)}
										</Text>
										<Radio
											id={`mobile-sort-${mode.value}`}
											value={mode.value}
											text={''}
											size='small'
											checked={isSelected}
											onChange={() =>
												handleModeSelect(mode)
											}
											labelAlignment='leading'
											hasCheckAnimation={true}
										/>
									</div>
								);
							})}
						</div>
					</div>
				</Swipesheet.Content>
			</Swipesheet.Portal>
		</Swipesheet.Root>
	);
};

MobileSortSheet.displayName = 'MobileSortSheet';
