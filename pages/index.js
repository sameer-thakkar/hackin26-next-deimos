import React from 'react';
import { connect } from 'react-redux';
import { fetchCities }  from 'Thunks/city';
import { fetchCurrencies } from '../src/thunks/currency';
import { fetchLanguages } from '../src/thunks/language';
import { fetchCategoriesByCityCodeWithDepth } from '../src/thunks/category'
import UrlUtils from '../src/utils/urlUtils'
import StateUtils from '../src/utils/stateUtils'


class Index extends React.Component {
  static getInitialProps ({store, query}) {
    const cityCode =
        UrlUtils.getApiString(query.city || '') ||
        StateUtils.getCurrentCityCode(store.getState()) ||
        '';
    return Promise.all([
        cityCode
          ? store.dispatch(
          fetchCategoriesByCityCodeWithDepth({
            cityCode,
            depth: 3,
            lang: query.lang,
          }),
          )
          : null,
        store.dispatch(fetchCities()),
        store.dispatch(fetchCurrencies()),
        store.dispatch(fetchLanguages()),
    ]);
  }

  componentDidMount() {
  }

    render () {
      return(
        <div>
          Hello Tarik, Data is fetched
        </div>
      )
  }
}
const mapStateToProps = (state, ownProps) =>{
  return state.toJS();
};

const mapDispatchToProps = dispatch => ({
});

export default connect(mapStateToProps, mapDispatchToProps)(Index)

