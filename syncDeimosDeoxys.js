const fs = require('fs-extra');

const copySrcFromDeimosToDeoxys = () => {
    if (fs.pathExistsSync('./deoxys/src') && fs.pathExistsSync('./deoxys/static') ) {
        fs.copySync('./deoxys/src', './src', {overwrite: true});
        fs.copySync('./deoxys/static', './static', {overwrite: true})
    }
};


const copySrcFromDeoxysToDeimos = () => {
    if ( fs.pathExistsSync('./src') && fs.pathExistsSync('./static'))   {
        fs.copySync('./src', './deoxys/src', {overwrite: true});
        fs.copySync('./static', './deoxys/static', {overwrite: true})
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