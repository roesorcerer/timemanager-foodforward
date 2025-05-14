import swaggerJsdoc from 'swagger-jsdoc';

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Time Manager API',
            version: '1.0.0',
            description: 'API documentation for the Time Manager application',
        },
        servers: [
            { 
                url: 'https://ff-time-backend-weathered-glitter-4884.fly.dev/',
                description: 'Production server',
            },
            {
                url: 'http://localhost:3000',
                description: 'Development server',
            },
            
        ],
    },
    apis: ['./routes/*.js'],
};

const swaggerSpecs = swaggerJsdoc(options);

export { swaggerSpecs };


