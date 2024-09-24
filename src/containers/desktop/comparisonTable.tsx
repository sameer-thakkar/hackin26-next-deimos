import React, { useState } from 'react';
import { connect } from 'react-redux';
import classNames from 'classnames';

import { Button } from '@headout/eevee';

import {
	AvailabilityContainer,
	AvailabilitySection,
	InclusionsContainer,
	MoreDetailsSection,
	RowHeading,
	SvgContainer,
	TableContainer,
	TableRow,
	TableRowDivider,
	TableRowElement,
	TableRowSection,
	TableText,
} from 'Containers/desktop/comparisonTableStyles';
import DateListWrapper from 'Containers/desktop/dateListWrapper';

import Conditional from 'Components/common/conditional';
import DangerousHTML from 'Components/common/dangerousHTML';
import ProductCard from 'Components/common/productCardComponent';
import ReadMoreBox from 'Components/common/readMoreBox';
import ShimmerBlock from 'Components/desktop/shimmerBlock';

import {
	ClockSvg,
	CrossCircleSvg,
	TickCircleSvg,
	TickSvg,
} from 'Assets/svg/collections';
import { ChevronRight } from 'Assets/svg/productCard';

import { trackButtonClick } from 'Utils/analytics';
import { formatDurationToHoursMinutes } from 'Utils/dateUtils';
import { createSanitisedIdentifer } from 'Utils/gen';
import { getCancellationPolicyString } from 'Utils/productUtils';
import { getCalendarInventories, getProductCard } from 'Utils/stateUtils';
import { getApiString } from 'Utils/urlUtils';

import { fetchCalendarInventories } from 'Thunks/calendar';
import { resetBookingStore } from 'Actions/booking';

import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	BUTTON_LOADING_THRESHOLD_TIME,
	CANCELLATION_POLICY,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import { EN } from 'Static/labels/english';

const BookNowLink = ({ lang, id, flowType }: any) => {
	let substageRoute = '';
	const [isButtonLoading, setIsButtonLoading] = useState(false);

	switch (true) {
		case flowType === BOOKING_FLOW_TYPE.SEATMAP:
			substageRoute = `${BOOKING_FLOW_STAGE.SEATMAP_VARIANT?.toLowerCase()}/`;
			break;
		case flowType === BOOKING_FLOW_TYPE.SVG:
			substageRoute = `${BOOKING_FLOW_STAGE.SVG_VARIANT?.toLowerCase()}/`;
			break;
		default:
			substageRoute = '';
	}
	const bookingFlowUrl = `/${
		lang && lang !== 'en' ? `${lang}/` : ''
	}book/${id}/${substageRoute}`;
	return (
		<Button
			as={'button'}
			size='medium'
			btnType='primary'
			variant='primary'
			state={isButtonLoading ? 'loading' : 'default'}
			primaryText={strings.CBB_BOOK_NOW}
			onClick={() => {
				setIsButtonLoading(true);
				setTimeout(
					() => setIsButtonLoading(false),
					BUTTON_LOADING_THRESHOLD_TIME,
				);
				window.open(bookingFlowUrl, '_self');
				trackButtonClick({
					buttonText: EN.CBB_BOOK_NOW,
					intent: 'Book',
				});
			}}
			data-qa-marker='comparison-table-book-now-button'
			data-qa-id='comparison-table-book-now-button'
		/>
	);
};

const InclusionElement = ({ children }: any) => (
	<InclusionsContainer>
		<SvgContainer className={'inclusion-container'}>
			<TickSvg className={'tick-icon'} role='img' aria-hidden='true' />
		</SvgContainer>
		<TableText className={'table-text'}>{children}</TableText>
	</InclusionsContainer>
);

const MoreDetailsLink = ({ urlSlug }: any) => {
	return (
		<MoreDetailsSection>
			<a
				href={urlSlug}
				target={'_blank'}
				className={'product-page-link'}
				rel='noreferrer'
			>
				<TableText className={'table-text more-details'}>
					{strings.COLLECTIONS_PAGE.COMPARISON_TABLE.MORE_DETAILS}
				</TableText>
				<SvgContainer>
					<ChevronRight className={'tick-icon'} />
				</SvgContainer>
			</a>
		</MoreDetailsSection>
	);
};

const fetchInventoryForPicks = async (
	picksInfoIds: any,
	onFetchCalendarInvs: any,
	onResetBookingStore: any,
) => {
	await Promise.all(
		picksInfoIds.map((id: any) =>
			onResetBookingStore({
				id,
			}),
		),
	);
	await Promise.all(
		picksInfoIds.map((id: any) =>
			onFetchCalendarInvs({
				id,
			}),
		),
	);
};

const productDetailsSection = ({ picksInfoIds }: any) =>
	picksInfoIds.map((id: any, index: any) => {
		const elementClassName = classNames({
			'no-margin-right': index === picksInfoIds.length - 1,
			'margin-adjust': true,
		});
		return (
			<TableRowElement className={elementClassName} key={id}>
				<ProductCard
					id={id}
					isComparisonTable
					parentIdentifier={createSanitisedIdentifer(
						'comparison-table',
					)}
				/>
			</TableRowElement>
		);
	});

const productAvailabilitySection = ({
	picksInfoIds,
	hasInventoryLoaded,
	lang,
	picksTourInfo,
	calendarFlowType,
}: any) =>
	picksInfoIds.map((id: any, index: any) => {
		const elementClassName = classNames({
			'no-margin-right': index === picksInfoIds.length - 1,
		});
		return (
			<TableRowElement className={elementClassName} key={id}>
				<AvailabilityContainer>
					<Conditional if={!hasInventoryLoaded}>
						<AvailabilitySection>
							{Array.from(new Array(5), (_, index) => (
								<ShimmerBlock
									key={`${elementClassName}-shimmer-${index}`}
								/>
							))}
						</AvailabilitySection>
					</Conditional>

					<Conditional if={hasInventoryLoaded}>
						<AvailabilitySection>
							<DateListWrapper
								id={id}
								isComparisonTable
								lang={lang}
								comparisonTableProductInfo={picksTourInfo[id]}
							/>
						</AvailabilitySection>
					</Conditional>
					<BookNowLink
						id={id}
						lang={lang}
						flowType={calendarFlowType?.[id]}
					/>
				</AvailabilityContainer>
			</TableRowElement>
		);
	});

const productDurationSection = ({ picksInfoIds, picksTourInfo }: any) =>
	picksInfoIds.map((id: any, index: any) => {
		const elementClassName = classNames({
			'no-margin-right': index === picksInfoIds.length - 1,
		});
		const minDuration = picksTourInfo[id]?.minDuration;
		const maxDuration = picksTourInfo[id]?.maxDuration;
		let duration;
		if (minDuration === maxDuration) {
			if (minDuration) {
				duration = formatDurationToHoursMinutes(minDuration);
			}
		} else {
			if (minDuration && maxDuration) {
				duration = `${formatDurationToHoursMinutes(
					minDuration,
				)} - ${formatDurationToHoursMinutes(maxDuration)}`;
			}
		}
		if (!duration) {
			duration =
				strings.COLLECTIONS_PAGE.COMPARISON_TABLE.FLEXIBLE_DURATION;
		}
		return (
			<TableRowElement className={elementClassName} key={id}>
				<TableText className={'table-text'}>{duration}</TableText>
			</TableRowElement>
		);
	});

const productInclusionsSection = ({ picksInfoIds, picksTourInfo }: any) =>
	picksInfoIds.map((id: any, index: any) => {
		const inclusionInfo = picksTourInfo[id]?.inclusions
			?.replace(/<li>/g, '')
			?.replace(/<[/]li>/g, '--')
			?.replace(/<ul>/g, '')
			?.replace(/<[/]ul>/g, '')
			?.split('--');
		if (inclusionInfo) inclusionInfo.splice(-1, 1);
		const elementClassName = classNames({
			'no-margin-right': index === picksInfoIds.length - 1,
			inclusions: true,
			'opaque-background': true,
		});
		return (
			<TableRowElement className={elementClassName} key={id}>
				<ReadMoreBox
					height={100}
					isInclusions
					expandedClassName={`inclusion_${id}`}
				>
					{inclusionInfo?.map((info: any) => (
						<InclusionElement key={id}>
							<DangerousHTML
								html={info}
								className={`content-html table-text`}
							/>
						</InclusionElement>
					))}
				</ReadMoreBox>
			</TableRowElement>
		);
	});

const productCancellationSection = ({ picksInfoIds, picksTourInfo }: any) =>
	picksInfoIds.map((id: any, index: any) => {
		const elementClassName = classNames({
			'no-margin-right': index === picksInfoIds.length - 1,
		});
		const { cancellationPolicy, reschedulePolicy, ticketValidity } =
			picksTourInfo[id];
		let cancellationPolicyNature;
		if (cancellationPolicy) {
			const { cancellableUpTo, cancellable } = cancellationPolicy;
			if (cancellable) {
				cancellationPolicyNature =
					cancellableUpTo === 0
						? CANCELLATION_POLICY.FULL
						: CANCELLATION_POLICY.PARTIAL;
			} else {
				cancellationPolicyNature = 'NONE';
			}
		}
		let cancellationSvg;
		// @ts-expect-error TS(2345): Argument of type '{ cancellationPolicy: any; resch... Remove this comment to see the full error message
		const cancellationInfoText = getCancellationPolicyString({
			cancellationPolicy,
			reschedulePolicy,
			ticketValidity,
		});
		switch (cancellationPolicyNature) {
			case CANCELLATION_POLICY.FULL: {
				cancellationSvg = (
					<TickCircleSvg className={'cancellation-icon'} />
				);
				break;
			}
			case CANCELLATION_POLICY.PARTIAL: {
				cancellationSvg = <ClockSvg className={'cancellation-icon'} />;
				break;
			}
			default:
				cancellationSvg = (
					<CrossCircleSvg className={'cancellation-icon'} />
				);
				break;
		}
		return (
			<TableRowElement className={elementClassName} key={id}>
				<SvgContainer className={'cancellation-icon'} role='none'>
					{cancellationSvg}
				</SvgContainer>
				<TableText className={'table-text'}>
					{cancellationInfoText}
				</TableText>
			</TableRowElement>
		);
	});

const productBookNowSection = ({ picksInfoIds, picksTourInfo, lang }: any) =>
	picksInfoIds.map((id: any, index: any) => {
		const elementClassName = classNames({
			'no-margin-right': index === picksInfoIds.length - 1,
			'no-heading-element': true,
			'more-details': true,
		});
		const urlSlug = picksTourInfo[id]?.urlSlugs[getApiString(lang) || 'EN'];
		return (
			<TableRowElement className={elementClassName} key={id}>
				<BookNowLink id={id} lang={lang} />
				<MoreDetailsLink urlSlug={urlSlug} />
			</TableRowElement>
		);
	});

const shouldShowSection = ({
	picksInfoIds,
	key,
	pickTourInfo,
}: {
	picksInfoIds: string[];
	key: string;
	pickTourInfo: Record<string, any>;
}) => {
	return picksInfoIds.every(id => pickTourInfo[id]?.[key]);
};

const ComparisonTable = ({
	onFetchCalendarInvs,
	picksInfoIds,
	onResetBookingStore,
	picksTourInfo,
	lang,
	calendarFlowType,
}: any) => {
	const [hasInventoryLoaded, setHasInventoryLoaded] = React.useState(false);
	React.useEffect(() => {
		fetchInventoryForPicks(
			picksInfoIds,
			onFetchCalendarInvs,
			onResetBookingStore,
		).then(() => setHasInventoryLoaded(true));
	}, [onFetchCalendarInvs, onResetBookingStore, picksInfoIds]);
	return (
		<TableContainer>
			<TableRow className={'sticky-wrapper'}>
				<TableRowSection>
					{productDetailsSection({ picksInfoIds })}
				</TableRowSection>
			</TableRow>
			<TableRowDivider />
			<TableRow>
				<RowHeading className={'row-heading'}>
					{strings.COLLECTIONS_PAGE.COMPARISON_TABLE.SELECT_DATE}
				</RowHeading>
				<TableRowSection>
					{productAvailabilitySection({
						picksInfoIds,
						hasInventoryLoaded,
						picksTourInfo,
						lang,
						calendarFlowType,
					})}
				</TableRowSection>
			</TableRow>
			<TableRowDivider />
			<TableRow>
				<RowHeading className={'row-heading'}>
					{strings.COLLECTIONS_PAGE.COMPARISON_TABLE.DURATION}
				</RowHeading>
				<TableRowSection>
					{productDurationSection({
						picksInfoIds,
						picksTourInfo,
					})}
				</TableRowSection>
			</TableRow>
			<TableRowDivider />
			<Conditional
				if={shouldShowSection({
					picksInfoIds,
					key: 'inclusions',
					pickTourInfo: picksTourInfo,
				})}
			>
				<TableRow>
					<RowHeading className={'row-heading'}>
						{strings.COLLECTIONS_PAGE.COMPARISON_TABLE.INCLUSIONS}
					</RowHeading>
					<TableRowSection>
						{productInclusionsSection({
							picksInfoIds,
							picksTourInfo,
						})}
					</TableRowSection>
				</TableRow>
				<TableRowDivider />
			</Conditional>
			<Conditional
				if={shouldShowSection({
					picksInfoIds,
					key: 'cancellationPolicy',
					pickTourInfo: picksTourInfo,
				})}
			>
				<TableRow>
					<RowHeading className={'row-heading'}>
						{strings.CANCELLATION_POLICY_HEADING}
					</RowHeading>
					<TableRowSection>
						{productCancellationSection({
							picksInfoIds,
							picksTourInfo,
						})}
					</TableRowSection>
				</TableRow>
				<TableRowDivider />
			</Conditional>
			<TableRow>
				<TableRowSection>
					{productBookNowSection({
						picksInfoIds,
						picksTourInfo,
						lang,
					})}
				</TableRowSection>
			</TableRow>
		</TableContainer>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const {
		comparisonTableInfo: { tourGroupIds: picksInfoIds },
	} = ownProps;
	let picksTourInfo = {},
		calendarFlowType = {};
	picksInfoIds.forEach((id: any) => {
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		picksTourInfo[id] = getProductCard(state, id);
	});
	picksInfoIds.forEach((id: any) => {
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		calendarFlowType[id] =
			getCalendarInventories(state, id)?.flowType ?? null;
	});
	return {
		picksInfoIds,
		picksTourInfo,
		calendarFlowType,
	};
};

const mapDispatchToProps = {
	onFetchCalendarInvs: fetchCalendarInventories,
	onResetBookingStore: resetBookingStore,
};

export default connect(mapStateToProps, mapDispatchToProps)(ComparisonTable);
