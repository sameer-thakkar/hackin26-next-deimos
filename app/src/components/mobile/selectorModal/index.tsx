'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAtomValue } from 'jotai';

import { cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LP from 'Components/common/localizedTags/localizedParagraph';

import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';
import { CloseSVGIcon, SearchIconMobileSvg } from 'Assets/svg/feedPage';

import { dictionaryAtom } from 'State/atoms/dictionary';

import { SEARCHABLE_MODAL_MIN_ITEMS } from 'Constants/constants';

import {
	circle,
	clearSearch,
	closeIcon,
	firstListHeading,
	headingContainer,
	headingText,
	inputStyles,
	langItem,
	langLink,
	listContainer,
	listHeading,
	modalHeader,
	notFoundText,
	separator,
} from './styles';

type SelectorModalProps = {
	heading?: string;
	className?: string;
	selection?: string;
	selectionList?: any[];
	secondarySelectionList?: any[];
	primaryListHeading?: string;
	secondaryListHeading?: string;
	onSelectionChange?: (...args: any[]) => any;
	filterPredicate?: (...args: any[]) => any;
	filterPredicateFactory?: (...args: any[]) => any;
	deactivateModal?: (...args: any[]) => any;
	useAnchorTag?: boolean;
};

const SelectorModal = ({
	className,
	deactivateModal,
	selectionList = [],
	secondarySelectionList = [],
	primaryListHeading,
	secondaryListHeading,
	heading,
	selection,
	onSelectionChange,
	filterPredicate,
	filterPredicateFactory,
	useAnchorTag,
}: SelectorModalProps) => {
	const dictionary = useAtomValue(dictionaryAtom);
	const [query, setQuery] = useState('');

	const onSearchInputChange = (e: any) => {
		setQuery(e.target.value);
	};

	const clearSearchQuery = (e: any) => {
		const closeButton = e.currentTarget;
		if (closeButton) {
			const searchInputNode =
				closeButton.parentNode.querySelector('input');
			if (searchInputNode) {
				searchInputNode.value = '';
				setQuery('');
			}
		}
	};

	const closeModal = () => {
		setQuery('');
		deactivateModal?.();
	};

	const searchable =
		selectionList.length + secondarySelectionList.length >=
		SEARCHABLE_MODAL_MIN_ITEMS;
	const multipleList = selectionList.length && secondarySelectionList.length;
	return (
		<div className={`selector-modal ${className || ''}`}>
			<div className={headingContainer}>
				<Conditional if={heading}>
					<div className={headingText}>{heading}</div>
					<div className={separator} />
				</Conditional>
				<CloseIcon
					onClick={closeModal}
					className={cx(
						closeIcon({ searchable: !!searchable }),
						'close-icon',
					)}
				/>

				<Conditional if={searchable}>
					<div className={cx(modalHeader, 'modal-header')}>
						<div className='search-bar'>
							<SearchIconMobileSvg className='search-icon' />
							<input
								id='currency-search-box'
								className={inputStyles}
								type='text'
								placeholder={
									dictionary.STICKY_FOOTER.HEADING.SEARCH
								}
								aria-label={
									dictionary.STICKY_FOOTER.HEADING.SEARCH
								}
								onChange={onSearchInputChange}
							/>

							<Conditional if={query}>
								<div onClick={clearSearchQuery}>
									<CloseSVGIcon className={clearSearch} />
								</div>
							</Conditional>
						</div>
					</div>
				</Conditional>
			</div>
			{query ? (
				<ul className={cx(listContainer, 'selection-list', className)}>
					<SelectorList
						selection={selection}
						selectionList={[
							...selectionList,
							...secondarySelectionList,
						]}
						onSelectionChange={onSelectionChange}
						filterPredicate={
							filterPredicate ?? filterPredicateFactory?.()
						}
						query={query}
						useAnchorTag={useAnchorTag}
					/>
				</ul>
			) : (
				<>
					<Conditional if={!multipleList}>
						<ul
							className={cx(
								listContainer,
								'selection-list',
								className,
							)}
						>
							<SelectorList
								selection={selection}
								selectionList={selectionList}
								onSelectionChange={onSelectionChange}
								filterPredicate={filterPredicate}
								query={query}
								useAnchorTag={useAnchorTag}
							/>
						</ul>
					</Conditional>
					<Conditional if={multipleList}>
						<ul
							className={cx(
								listContainer,
								'selection-list',
								'multiple-selection-list',
								className,
							)}
						>
							<Conditional if={!!selectionList}>
								<div>
									<span
										className={cx(
											listHeading,
											firstListHeading,
										)}
									>
										<LH3>{primaryListHeading}</LH3>
									</span>
									<SelectorList
										selection={selection}
										selectionList={selectionList}
										onSelectionChange={onSelectionChange}
										filterPredicate={filterPredicateFactory?.()}
										query={query}
										useAnchorTag={useAnchorTag}
									/>
								</div>
							</Conditional>
							<Conditional if={!!secondarySelectionList}>
								<div>
									<span className={listHeading}>
										<LH3>{secondaryListHeading}</LH3>
									</span>
									<SelectorList
										selection={selection}
										selectionList={secondarySelectionList}
										onSelectionChange={onSelectionChange}
										filterPredicate={filterPredicateFactory?.()}
										query={query}
										useAnchorTag={useAnchorTag}
									/>
								</div>
							</Conditional>
						</ul>
					</Conditional>
				</>
			)}
		</div>
	);
};

const SelectorList = ({
	selection,
	selectionList,
	onSelectionChange,
	filterPredicate,
	query,
	useAnchorTag,
}: any) => {
	const dictionary = useAtomValue(dictionaryAtom);

	let filteredList = selectionList;
	if (query) {
		filteredList = filterPredicate({ query, list: selectionList });
		if (!filteredList.length && !filteredList.length) {
			return (
				<LP className={notFoundText}>
					{dictionary.SEARCH_LIST_PAGE.NO_RESULT_FOUND}
				</LP>
			);
		}
	}
	return filteredList.map((details: any) => {
		const { selectionText, selectionCode, selectionLink, htmlText } =
			details;
		if (!selectionText || !selectionCode) return null;
		const currentSelection = selection === selectionCode;
		const listItemClass = `selection-list-item ${
			currentSelection ? 'current-selection' : ''
		}`;
		return (
			<li
				key={selectionCode}
				className={listItemClass}
				onClick={() => onSelectionChange(selectionCode)}
			>
				{useAnchorTag ? (
					<Link
						className={cx(
							langLink,
							'selection-text',
							'lang-container',
						)}
						href={selectionLink}
						onClick={e => {
							// @ts-expect-error TS(1345): An expression of type 'void' cannot be tested for ... Remove this comment to see the full error message
							e.preventDefault() && e.stopPropagation();
							return false;
						}}
					>
						{selectionText}
					</Link>
				) : (
					<span
						className={cx(
							langItem({ isActive: currentSelection }),
							'selection-text',
						)}
					>
						{htmlText || selectionText}
					</span>
				)}
				<div className={circle({ selected: currentSelection })} />
			</li>
		);
	});
};

export default SelectorModal;
