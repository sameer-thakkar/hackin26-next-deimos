import React from 'react'

class Index extends React.Component {
  static getInitialProps ({ reduxStore, req }) {
    const isServer = !!req;
    return {}
  }

  render () {
    return <div>
      HEllo Tarik
    </div>
  }
}

export default (Index)
