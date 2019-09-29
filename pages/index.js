import React from 'react';
import { connect } from 'react-redux';
import { fetchCities }  from '../src/thunks/city';
import { fetchCurrencies } from '../src/thunks/currency';
import { fetchLanguages } from '../src/thunks/language';


class Index extends React.Component {
  static getInitialProps ({ reduxStore, req }) {
    const isServer = !!req;
    reduxStore.dispatch(fetchCities());
    reduxStore.dispatch(fetchCurrencies());
    reduxStore.dispatch(fetchLanguages());
    return {}
  }

  render () {

    return <div>
      HEllo Tarik, Data Is being fetch
    </div>
  }
}

const mapStateToProps = (state, ownProps) => {
  console.log(state.toJS());
  return {}
};

export default connect(mapStateToProps, null)(Index)

