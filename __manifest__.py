{
    "name": "CWITS Website",
    "version": "1.0.0",
    "category": "Website",
    "summary": "Cyber World IT Sector website and service portal",
    "depends": ["website", "portal"],
    "data": [
        "views/templates.xml",
    ],
    "assets": {
        "web.assets_frontend": [
            "cwits_website/static/src/css/cwits.css",
            "cwits_website/static/src/js/cwits.js",
        ],
    },
    "installable": True,
    "application": True,
    "license": "LGPL-3",
}
