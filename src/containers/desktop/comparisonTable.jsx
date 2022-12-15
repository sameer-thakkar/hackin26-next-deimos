/* Node Dependencies */
import React from 'react';
import { useRouter } from 'next/router';
import { connect } from 'react-redux';
import classNames from 'classnames';

/* Components/Containers */
import ProductCard from 'Components/common/productCardComponent';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Conditional from 'Components/common/conditional';
import ShimmerBlock from 'Components/desktop/shimmerBlock';
import DateListWrapper from 'Containers/desktop/dateListWrapper';
import ReadMoreBox from 'Components/common/readMoreBox';
import DangerousHTML from 'Components/common/dangerousHTML';

/* Assets */
import {
	TickSvg,
	ClockSvg,
	CrossCircleSvg,
	TickCircleSvg,
} from 'Assets/svg/collections';
import { ChevronRight } from 'Assets/svg/productCard';

/* Utilities */
import { getProductCard } from 'Utils/stateUtils';
import { trackButtonClick } from 'Utils/analytics';
import { formatDurationToHoursMinutes } from 'Utils/dateUtils';
import { getApiString } from 'Utils/urlUtils';
import { getCancellationPolicyString } from 'Utils/productUtils';
import { getCalendarInventories } from 'Utils/stateUtils';

/* Redux Store */
import { fetchCalendarInventories } from 'Thunks/calendar';
import { resetBookingStore } from 'Actions/booking';

/* Constants */
import { strings } from 'Constants/strings';
import { EN } from 'Static/labels/english';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	CANCELLATION_POLICY,
} from 'Constants/constants';

/* Styled Components */
import {
	TableContainer,
	TableRow,
	TableRowSection,
	RowHeading,
	TableRowElement,
	TableRowDivider,
	SvgContainer,
	BookNowButton,
	TableText,
	MoreDetailsSection,
	AvailabilityContainer,
	AvailabilitySection,
	InclusionsContainer,
} from 'Containers/desktop/comparisonTableStyles';

const BookNowLink = ({ lang, id, flowType }) => {
	const router = useRouter();
	let substageRoute = '';

	switch (true) {
		case flowType === BOOKING_FLOW_TYPE.SEATMAP?.toUpperCase():
			substageRoute = `${BOOKING_FLOW_STAGE.SEATMAP_SELECT}/`;
			break;
		case flowType === BOOKING_FLOW_TYPE.SVG?.toUpperCase():
			substageRoute = `${BOOKING_FLOW_STAGE.SVG_SELECT}/`;
			break;
		default:
			substageRoute = '';
	}
	const bookingFlowUrl = `/${
		lang && lang !== 'en' ? `${lang}/` : ''
	}book/${id}/${substageRoute}`;
	return (
		<BookNowButton
			className={'link-wrapper'}
			onClick={() => {
				trackButtonClick({
					buttonText: EN.CBB_BOOK_NOW,
					intent: 'Book',
				});
				router.push(bookingFlowUrl);
			}}
		>
			<LSpan className={'link-text'}>{strings.CBB_BOOK_NOW}</LSpan>
		</BookNowButton>
	);
};

const InclusionElement = ({ children }) => (
	<InclusionsContainer>
		<SvgContainer className={'inclusion-container'}>
			<TickSvg className={'tick-icon'} />
		</SvgContainer>
		<TableText className={'table-text'}>{children}</TableText>
	</InclusionsContainer>
);

const MoreDetailsLink = ({ urlSlug }) => {
	return (
		<a
			href={urlSlug}
			target={'_blank'}
			className={'product-page-link'}
			rel='noreferrer'
		>
			<MoreDetailsSection>
				<TableText className={'table-text more-details'}>
					{strings.COLLECTIONS_PAGE.COMPARISON_TABLE.MORE_DETAILS}
				</TableText>
				<SvgContainer>
					<ChevronRight className={'tick-icon'} />
				</SvgContainer>
			</MoreDetailsSection>
		</a>
	);
};

const fetchInventoryForPicks = async (
	picksInfoIds,
	onFetchCalendarInvs,
	onResetBookingStore,
) => {
	await Promise.all(
		picksInfoIds.map(id =>
			onResetBookingStore({
				id,
			}),
		),
	);
	await Promise.all(
		picksInfoIds.map(id =>
			onFetchCalendarInvs({
				id,
			}),
		),
	);
};

const productDetailsSection = ({ picksInfoIds }) =>
	picksInfoIds.map((id, index) => {
		const elementClassName = classNames({
			'no-margin-right': index === picksInfoIds.length - 1,
			'margin-adjust': true,
		});
		return (
			<TableRowElement className={elementClassName} key={id}>
				<ProductCard id={id} isComparisonTable />
			</TableRowElement>
		);
	});

const productAvailabilitySection = ({
	picksInfoIds,
	hasInventoryLoaded,
	lang,
	picksTourInfo,
	calendarFlowType,
}) =>
	picksInfoIds.map((id, index) => {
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

const productDurationSection = ({ picksInfoIds, picksTourInfo }) =>
	picksInfoIds.map((id, index) => {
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

const productInclusionsSection = ({ picksInfoIds, picksTourInfo }) =>
	picksInfoIds.map((id, index) => {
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
					{inclusionInfo?.map(info => (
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

const productCancellationSection = ({ picksInfoIds, picksTourInfo }) =>
	picksInfoIds.map((id, index) => {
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
				<SvgContainer className={'cancellation-icon'}>
					{cancellationSvg}
				</SvgContainer>
				<TableText className={'table-text'}>
					{cancellationInfoText}
				</TableText>
			</TableRowElement>
		);
	});

const productBookNowSection = ({ picksInfoIds, picksTourInfo, lang }) =>
	picksInfoIds.map((id, index) => {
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

const ComparisonTable = ({
	onFetchCalendarInvs,
	picksInfoIds,
	onResetBookingStore,
	picksTourInfo,
	lang,
	calendarFlowType,
}) => {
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

const mapStateToProps = (state, ownProps) => {
	const {
		comparisonTableInfo: { tourGroupIds: picksInfoIds },
	} = ownProps;
	let picksTourInfo = {},
		calendarFlowType = {};
	picksInfoIds.forEach(id => {
		picksTourInfo[id] = getProductCard(state, id);
	});
	picksInfoIds.forEach(id => {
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
