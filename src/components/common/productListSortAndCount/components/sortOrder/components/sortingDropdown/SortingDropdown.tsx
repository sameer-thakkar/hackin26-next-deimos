import type { FC } from 'react';
import React, { Fragment, useState } from 'react';

import { Dropdown, Radio, Text } from '@headout/eevee';
import ChevronDown from '@headout/onix/web/ui/chevron/stroke/ChevronDown';
import ChevronTop from '@headout/onix/web/ui/chevron/stroke/ChevronTop';

import { SortTrigger } from 'Components/common/productListSortAndCount/components/sortOrder/components/sortTrigger';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { sortingDropdownStyles } from './styles';
import type { TSortingDropdownProps } from './types';

export const SortingDropdown: FC<TSortingDropdownProps> = ({
	sortModesList,
	selectedMode,
	onModeClick,
	triggerLabel,
	isMobile = false,
}) => {
	const intl = useIntlAdapter();
	const styles = sortingDropdownStyles();
	const [isOpen, setIsOpen] = useState(false);

	return (
		<Dropdown.Root
			onOpenChange={setIsOpen}
			modal={false}
			data-qa-marker='qaid-product-list-sorting-dropdown'
		>
			<Dropdown.Trigger asChild>
				<SortTrigger
					isMobile={isMobile}
					triggerLabel={triggerLabel}
					selectedText={intl.t(selectedMode.label)}
					chevronSvg={isOpen ? ChevronTop : ChevronDown}
				/>
			</Dropdown.Trigger>

			<Dropdown.Portal>
				<Dropdown.Content
					data-qa-marker='qaid-product-list-sorting-dropdown-options-container'
					className={styles.content}
					side='bottom'
					align='end'
					showScrollbar={false}
				>
					{sortModesList.map(mode => {
						const isSelected = selectedMode.value === mode.value;

						return (
							<Fragment key={mode.value}>
								<Dropdown.Item
									className={styles.item}
									data-selected={isSelected}
									onSelect={() => onModeClick(mode)}
								>
									<Text
										as='span'
										textStyle='ui.label.regular'
										color='semantic.text.grey.2'
									>
										{intl.t(mode.label)}
									</Text>
									<Radio
										id={`sort-${mode.value}`}
										value={mode.value}
										text={''}
										checked={isSelected}
										onChange={() => onModeClick(mode)}
										size='small'
										hasCheckAnimation={false}
										labelAlignment='leading'
									/>
								</Dropdown.Item>
							</Fragment>
						);
					})}
				</Dropdown.Content>
			</Dropdown.Portal>
		</Dropdown.Root>
	);
};

SortingDropdown.displayName = 'SortingDropdown';
