const fs = require('fs-extra');

const copySrcFromDeimosToDeoxys = () => {
    if (fs.pathExistsSync('./deimos/src') && fs.pathExistsSync('./deimos/static') ) {
        fs.copySync('./deimos/src', './src', {overwrite: true});
        fs.copySync('./deimos/static', './static', {overwrite: true})
    }
};


const copySrcFromDeoxysToDeimos = () => {
    if ( fs.pathExistsSync('./src') && fs.pathExistsSync('./static'))   {
        fs.copySync('./src', './deimos/src', {overwrite: true});
        fs.copySync('./static', './deimos/static', {overwrite: true})
    }
};


for (let i=0; i < process.argv.length; i++) {
    switch (process.argv[i]) {
        case 'copySrcFromDeimosToDeoxys':
            copySrcFromDeimosToDeoxys();
            break;
        case 'copySrcFromDeoxysToDeimos':
            copySrcFromDeoxysToDeimos();
            break;
    }
}

module.exports.copySrcFromDeimosToDeoxys = copySrcFromDeimosToDeoxys;
module.exports.copySrcFromDeoxysToDeimos = copySrcFromDeoxysToDeimos;