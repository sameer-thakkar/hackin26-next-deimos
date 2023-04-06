import React from 'react';
import PropTypes from 'prop-types';

/**
 * Supplies the latest non null meta data to be used to populate filters to the
 * WrappedComponent.
 *
 * The meta data corresponding to the tour list keeps becoming
 * null as the params keep changing while the user applies filters. So mean while
 * instead of snaps and white spaces, we show the filters according to the data
 * received previously
 *
 * For ex: when the user puts a price filter > 50 in broadway page,
 * we use the meta data of `tags=broadway&categoryId=24` until the meta data of
 * `tags=broadway&categoryId=24&filter-price-low=50` is loading
 * @param Filters mobile filters or desktop Filters(Elements) component
 */
const wrapFilters = (Filters: any) =>
	class WrapFilters extends React.Component {
		static propTypes = {
			metaData: PropTypes.object,
		};
		// @ts-expect-error TS(7006): Parameter 'props' implicitly has an 'any' type.
		constructor(props, ...args) {
			// @ts-expect-error TS(2556): A spread argument must either have a tuple type or... Remove this comment to see the full error message
			super(props, ...args);
			(this as any).latestMetaData = props.metaData;
		}
		UNSAFE_componentWillReceiveProps(nextProps: any) {
			if (nextProps.metaData)
				(this as any).latestMetaData = nextProps.metaData;
		}
		render() {
			// @ts-expect-error TS(2339): Property 'metaData' does not exist on type 'Readon... Remove this comment to see the full error message
			const { metaData, ...otherProps } = this.props;
			return (
				<Filters
					metaData={metaData || (this as any).latestMetaData}
					{...otherProps}
				/>
			);
		}
	};

export default wrapFilters;
