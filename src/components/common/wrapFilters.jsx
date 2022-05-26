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
const wrapFilters = Filters =>
	class WrapFilters extends React.Component {
		static propTypes = {
			metaData: PropTypes.object,
		};
		constructor(props, ...args) {
			super(props, ...args);
			this.latestMetaData = props.metaData;
		}
		UNSAFE_componentWillReceiveProps(nextProps) {
			if (nextProps.metaData) this.latestMetaData = nextProps.metaData;
		}
		render() {
			const { metaData, ...otherProps } = this.props;
			return (
				<Filters
					metaData={metaData || this.latestMetaData}
					{...otherProps}
				/>
			);
		}
	};

export default wrapFilters;
