/**
 * swagger.js
 *
 * Single-file Swagger / OpenAPI 3.0 documentation for the Inventory API.
 *
 * SETUP
 * ─────
 * 1. Install dependencies (if not already installed):
 *      npm install swagger-ui-express
 *
 * 2. In your app.js / server.js add TWO lines:
 *
 *      const { swaggerUi, swaggerSpec } = require('./swagger'); // adjust path
 *      app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
 *
 * 3. Start your server and open:
 *      http://localhost:<PORT>/api/docs
 */

const swaggerUi = require('swagger-ui-express');

// ─── OpenAPI specification (plain JS object — no YAML parser needed) ──────────

const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Inventory Management API',
    version: '1.0.0',
    description:
      'REST API for a multi-user inventory system built with Node.js, Express and MongoDB. ' +
      'All endpoints (except Auth) require a Bearer JWT token.',
  },
  servers: [
    { url: 'http://localhost:5000', description: 'Local development server' },
  ],

  // ── Reusable security scheme ────────────────────────────────────────────────
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Paste the JWT token returned by /api/auth/login or /api/auth/register.',
      },
    },

    // ── Reusable schemas ──────────────────────────────────────────────────────
    schemas: {

      // ── Auth ────────────────────────────────────────────────────────────────
      RegisterRequest: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name:     { type: 'string', example: 'Jane Doe' },
          email:    { type: 'string', format: 'email', example: 'jane@example.com' },
          password: { type: 'string', minLength: 8, example: 'secret123' },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email:    { type: 'string', format: 'email', example: 'jane@example.com' },
          password: { type: 'string', example: 'secret123' },
        },
      },
      AuthResponse: {
        type: 'object',
        properties: {
          message: { type: 'string', example: 'Login successful' },
          token:   { type: 'string', example: 'eyJhbGciOiJIUzI1NiIs...' },
          user: {
            type: 'object',
            properties: {
              id:    { type: 'string', example: '664abc123def456' },
              name:  { type: 'string', example: 'Jane Doe' },
              email: { type: 'string', example: 'jane@example.com' },
            },
          },
        },
      },

      // ── Category ────────────────────────────────────────────────────────────
      Category: {
        type: 'object',
        properties: {
          _id:         { type: 'string', example: '664cat000000000000000001' },
          user:        { type: 'string', example: '664usr000000000000000001' },
          name:        { type: 'string', example: 'Electronics' },
          description: { type: 'string', example: 'Electronic components and devices' },
          is_active:   { type: 'boolean', example: true },
          createdAt:   { type: 'string', format: 'date-time' },
          updatedAt:   { type: 'string', format: 'date-time' },
        },
      },
      CategoryRequest: {
        type: 'object',
        required: ['name'],
        properties: {
          name:        { type: 'string', example: 'Electronics' },
          description: { type: 'string', example: 'Electronic components and devices' },
        },
      },

      // ── Unit ────────────────────────────────────────────────────────────────
      Unit: {
        type: 'object',
        properties: {
          _id:       { type: 'string', example: '664unt000000000000000001' },
          user:      { type: 'string', example: '664usr000000000000000001' },
          name:      { type: 'string', example: 'Kilogram' },
          symbol:    { type: 'string', example: 'kg' },
          is_active: { type: 'boolean', example: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      UnitRequest: {
        type: 'object',
        required: ['name', 'symbol'],
        properties: {
          name:   { type: 'string', example: 'Kilogram' },
          symbol: { type: 'string', example: 'kg' },
        },
      },

      // ── Product ─────────────────────────────────────────────────────────────
      Product: {
        type: 'object',
        properties: {
          _id:             { type: 'string', example: '664prd000000000000000001' },
          user:            { type: 'string' },
          name:            { type: 'string', example: 'Laptop' },
          unit:            { $ref: '#/components/schemas/Unit' },
          category:        { $ref: '#/components/schemas/Category' },
          description:     { type: 'string', example: 'Business laptop 15"' },
          image:           { type: 'string', nullable: true, example: 'uploads/products/laptop.jpg' },
          quantity:        { type: 'number', example: 50 },
          min_stock_level: { type: 'number', nullable: true, example: 10 },
          is_active:       { type: 'boolean', example: true },
          is_low_stock:    { type: 'boolean', example: false },
          createdAt:       { type: 'string', format: 'date-time' },
          updatedAt:       { type: 'string', format: 'date-time' },
        },
      },
      ProductRequest: {
        type: 'object',
        required: ['name', 'unit'],
        properties: {
          name:            { type: 'string', example: 'Laptop' },
          unit:            { type: 'string', description: 'Unit ObjectId', example: '664unt000000000000000001' },
          category:        { type: 'string', description: 'Category ObjectId (optional)', example: '664cat000000000000000001' },
          description:     { type: 'string', example: 'Business laptop 15"' },
          min_stock_level: { type: 'number', example: 10 },
        },
      },

      // ── GRN ─────────────────────────────────────────────────────────────────
      GrnItem: {
        type: 'object',
        properties: {
          _id:               { type: 'string' },
          grn:               { type: 'string' },
          product:           { $ref: '#/components/schemas/Product' },
          quantity_received: { type: 'number', example: 20 },
          notes:             { type: 'string', example: 'Batch A' },
        },
      },
      Grn: {
        type: 'object',
        properties: {
          _id:           { type: 'string', example: '664grn000000000000000001' },
          grn_number:    { type: 'string', example: 'GRN-2026-001' },
          received_by:   { type: 'object', properties: { _id: { type: 'string' }, name: { type: 'string' }, email: { type: 'string' } } },
          source:        { type: 'string', example: 'ABC Suppliers' },
          received_date: { type: 'string', format: 'date', example: '2026-04-01' },
          notes:         { type: 'string', example: 'Monthly delivery' },
          status:        { type: 'string', enum: ['draft', 'confirmed'], example: 'draft' },
          confirmed_at:  { type: 'string', format: 'date-time', nullable: true },
          items:         { type: 'array', items: { $ref: '#/components/schemas/GrnItem' } },
          createdAt:     { type: 'string', format: 'date-time' },
        },
      },
      GrnRequest: {
        type: 'object',
        required: ['source', 'received_date', 'items'],
        properties: {
          source:        { type: 'string', example: 'ABC Suppliers' },
          received_date: { type: 'string', format: 'date', example: '2026-04-01' },
          notes:         { type: 'string', example: 'Monthly delivery' },
          items: {
            type: 'array',
            minItems: 1,
            items: {
              type: 'object',
              required: ['product_id', 'quantity_received'],
              properties: {
                product_id:        { type: 'string', example: '664prd000000000000000001' },
                quantity_received: { type: 'number', minimum: 0.01, example: 20 },
                notes:             { type: 'string', example: 'Batch A' },
              },
            },
          },
        },
      },

      // ── Stock Issue ──────────────────────────────────────────────────────────
      StockIssueItem: {
        type: 'object',
        properties: {
          _id:             { type: 'string' },
          stock_issue:     { type: 'string' },
          product:         { $ref: '#/components/schemas/Product' },
          quantity_issued: { type: 'number', example: 5 },
          notes:           { type: 'string', example: 'For lab use' },
        },
      },
      StockIssue: {
        type: 'object',
        properties: {
          _id:          { type: 'string', example: '664si0000000000000000001' },
          issue_number: { type: 'string', example: 'SI-2026-001' },
          issued_by:    { type: 'object', properties: { _id: { type: 'string' }, name: { type: 'string' }, email: { type: 'string' } } },
          issued_to:    { type: 'string', example: 'Lab Department' },
          issue_date:   { type: 'string', format: 'date', example: '2026-04-05' },
          notes:        { type: 'string', example: 'Weekly requisition' },
          status:       { type: 'string', enum: ['draft', 'confirmed'], example: 'draft' },
          confirmed_at: { type: 'string', format: 'date-time', nullable: true },
          items:        { type: 'array', items: { $ref: '#/components/schemas/StockIssueItem' } },
          createdAt:    { type: 'string', format: 'date-time' },
        },
      },
      StockIssueRequest: {
        type: 'object',
        required: ['issued_to', 'issue_date', 'items'],
        properties: {
          issued_to:  { type: 'string', example: 'Lab Department' },
          issue_date: { type: 'string', format: 'date', example: '2026-04-05' },
          notes:      { type: 'string', example: 'Weekly requisition' },
          items: {
            type: 'array',
            minItems: 1,
            items: {
              type: 'object',
              required: ['product_id', 'quantity_issued'],
              properties: {
                product_id:      { type: 'string', example: '664prd000000000000000001' },
                quantity_issued: { type: 'number', minimum: 0.01, example: 5 },
                notes:           { type: 'string', example: 'For lab use' },
              },
            },
          },
        },
      },

      // ── Paginated wrapper ────────────────────────────────────────────────────
      Pagination: {
        type: 'object',
        properties: {
          current_page: { type: 'integer', example: 1 },
          per_page:     { type: 'integer', example: 10 },
          total:        { type: 'integer', example: 42 },
          last_page:    { type: 'integer', example: 5 },
        },
      },

      // ── Generic responses ────────────────────────────────────────────────────
      MessageResponse: {
        type: 'object',
        properties: {
          message: { type: 'string' },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          message: { type: 'string', example: 'Something went wrong.' },
        },
      },
    },

    // ── Reusable responses ────────────────────────────────────────────────────
    responses: {
      Unauthorized: {
        description: 'Missing or invalid JWT token.',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
      },
      Forbidden: {
        description: 'Authenticated but not the owner of this resource.',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
      },
      NotFound: {
        description: 'Resource not found.',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
      },
      UnprocessableEntity: {
        description: 'Business rule violation (e.g. insufficient stock, already confirmed).',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
      },
      BadRequest: {
        description: 'Validation error — missing or invalid fields.',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
      },
    },

    // ── Reusable parameters ───────────────────────────────────────────────────
    parameters: {
      PageParam: {
        name: 'page', in: 'query', schema: { type: 'integer', default: 1 },
        description: 'Page number for pagination.',
      },
      LimitParam: {
        name: 'limit', in: 'query', schema: { type: 'integer', default: 10 },
        description: 'Items per page.',
      },
      SearchParam: {
        name: 'search', in: 'query', schema: { type: 'string' },
        description: 'Free-text search string.',
      },
      StatusParam: {
        name: 'status', in: 'query',
        schema: { type: 'string', enum: ['all', 'active', 'inactive'], default: 'all' },
        description: 'Filter by active / inactive status.',
      },
      PaginateParam: {
        name: 'paginate', in: 'query',
        schema: { type: 'string', enum: ['true', 'false'], default: 'true' },
        description: 'Set to false for a flat list (used in dropdowns). Returns only active records.',
      },
      IdParam: {
        name: 'id', in: 'path', required: true,
        schema: { type: 'string' },
        description: 'MongoDB ObjectId of the resource.',
      },
    },
  }, // end components

  // ── Global security (overridden per-endpoint where needed) ──────────────────
  security: [{ bearerAuth: [] }],

  // ═══════════════════════════════════════════════════════════════════════════
  // PATHS
  // ═══════════════════════════════════════════════════════════════════════════
  paths: {

    // ── AUTH ─────────────────────────────────────────────────────────────────

    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new user',
        security: [],   // public
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterRequest' } } },
        },
        responses: {
          201: { description: 'User registered', content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } } } },
          400: { $ref: '#/components/responses/BadRequest' },
        },
      },
    },

    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Log in and receive a JWT token',
        security: [],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } },
        },
        responses: {
          200: { description: 'Login successful', content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } } } },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },

    '/api/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Logout (client-side token drop)',
        responses: {
          200: { description: 'Logged out', content: { 'application/json': { schema: { $ref: '#/components/schemas/MessageResponse' } } } },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },

    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get the currently authenticated user',
        responses: {
          200: {
            description: 'Current user',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { user: { type: 'object' } },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },

    // ── CATEGORIES ───────────────────────────────────────────────────────────

    '/api/categories': {
      get: {
        tags: ['Categories'],
        summary: 'List categories',
        description: 'Returns a paginated list. Pass `paginate=false` to get a flat active-only list for dropdowns.',
        parameters: [
          { $ref: '#/components/parameters/StatusParam' },
          { $ref: '#/components/parameters/PaginateParam' },
          { $ref: '#/components/parameters/SearchParam' },
          { $ref: '#/components/parameters/PageParam' },
          { $ref: '#/components/parameters/LimitParam' },
        ],
        responses: {
          200: {
            description: 'Paginated categories',
            content: {
              'application/json': {
                schema: {
                  allOf: [
                    { $ref: '#/components/schemas/Pagination' },
                    { type: 'object', properties: { data: { type: 'array', items: { $ref: '#/components/schemas/Category' } } } },
                  ],
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Categories'],
        summary: 'Create a category',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CategoryRequest' } } },
        },
        responses: {
          201: {
            description: 'Category created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message:  { type: 'string' },
                    category: { $ref: '#/components/schemas/Category' },
                  },
                },
              },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },

    '/api/categories/{id}': {
      get: {
        tags: ['Categories'],
        summary: 'Get a single category',
        parameters: [{ $ref: '#/components/parameters/IdParam' }],
        responses: {
          200: { description: 'Category', content: { 'application/json': { schema: { $ref: '#/components/schemas/Category' } } } },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      put: {
        tags: ['Categories'],
        summary: 'Update a category',
        parameters: [{ $ref: '#/components/parameters/IdParam' }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CategoryRequest' } } },
        },
        responses: {
          200: {
            description: 'Updated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { message: { type: 'string' }, category: { $ref: '#/components/schemas/Category' } },
                },
              },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },

    '/api/categories/{id}/toggle-status': {
      patch: {
        tags: ['Categories'],
        summary: 'Toggle category active / inactive',
        description: 'Cannot deactivate a category that still has active products.',
        parameters: [{ $ref: '#/components/parameters/IdParam' }],
        responses: {
          200: {
            description: 'Status toggled',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { message: { type: 'string' }, category: { $ref: '#/components/schemas/Category' } },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          422: { $ref: '#/components/responses/UnprocessableEntity' },
        },
      },
    },

    // ── UNITS ────────────────────────────────────────────────────────────────

    '/api/units': {
      get: {
        tags: ['Units'],
        summary: 'List units',
        description: 'Returns a paginated list. Pass `paginate=false` for a flat active-only list.',
        parameters: [
          { $ref: '#/components/parameters/StatusParam' },
          { $ref: '#/components/parameters/PaginateParam' },
          { $ref: '#/components/parameters/SearchParam' },
          { $ref: '#/components/parameters/PageParam' },
          { $ref: '#/components/parameters/LimitParam' },
        ],
        responses: {
          200: {
            description: 'Paginated units',
            content: {
              'application/json': {
                schema: {
                  allOf: [
                    { $ref: '#/components/schemas/Pagination' },
                    { type: 'object', properties: { data: { type: 'array', items: { $ref: '#/components/schemas/Unit' } } } },
                  ],
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Units'],
        summary: 'Create a unit',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UnitRequest' } } },
        },
        responses: {
          201: {
            description: 'Unit created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { message: { type: 'string' }, unit: { $ref: '#/components/schemas/Unit' } },
                },
              },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },

    '/api/units/{id}': {
      get: {
        tags: ['Units'],
        summary: 'Get a single unit',
        parameters: [{ $ref: '#/components/parameters/IdParam' }],
        responses: {
          200: { description: 'Unit', content: { 'application/json': { schema: { $ref: '#/components/schemas/Unit' } } } },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      put: {
        tags: ['Units'],
        summary: 'Update a unit',
        parameters: [{ $ref: '#/components/parameters/IdParam' }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UnitRequest' } } },
        },
        responses: {
          200: {
            description: 'Updated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { message: { type: 'string' }, unit: { $ref: '#/components/schemas/Unit' } },
                },
              },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },

    '/api/units/{id}/toggle-status': {
      patch: {
        tags: ['Units'],
        summary: 'Toggle unit active / inactive',
        description: 'Cannot deactivate a unit that still has active products.',
        parameters: [{ $ref: '#/components/parameters/IdParam' }],
        responses: {
          200: {
            description: 'Status toggled',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { message: { type: 'string' }, unit: { $ref: '#/components/schemas/Unit' } },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          422: { $ref: '#/components/responses/UnprocessableEntity' },
        },
      },
    },

    // ── PRODUCTS ─────────────────────────────────────────────────────────────

    '/api/products': {
      get: {
        tags: ['Products'],
        summary: 'List products',
        parameters: [
          { $ref: '#/components/parameters/PageParam' },
          { $ref: '#/components/parameters/LimitParam' },
          { $ref: '#/components/parameters/SearchParam' },
          { $ref: '#/components/parameters/StatusParam' },
          {
            name: 'low_stock', in: 'query',
            schema: { type: 'string', enum: ['true', 'false'] },
            description: 'Filter to only products below their minimum stock level.',
          },
          {
            name: 'category', in: 'query',
            schema: { type: 'string' },
            description: 'Filter by Category ObjectId.',
          },
        ],
        responses: {
          200: {
            description: 'Paginated products',
            content: {
              'application/json': {
                schema: {
                  allOf: [
                    { $ref: '#/components/schemas/Pagination' },
                    { type: 'object', properties: { data: { type: 'array', items: { $ref: '#/components/schemas/Product' } } } },
                  ],
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Products'],
        summary: 'Create a product',
        description: 'Accepts `multipart/form-data` if an image is included, otherwise `application/json`.',
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                allOf: [
                  { $ref: '#/components/schemas/ProductRequest' },
                  { type: 'object', properties: { image: { type: 'string', format: 'binary' } } },
                ],
              },
            },
            'application/json': {
              schema: { $ref: '#/components/schemas/ProductRequest' },
            },
          },
        },
        responses: {
          201: {
            description: 'Product created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { message: { type: 'string' }, product: { $ref: '#/components/schemas/Product' } },
                },
              },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },

    '/api/products/{id}': {
      get: {
        tags: ['Products'],
        summary: 'Get a single product',
        parameters: [{ $ref: '#/components/parameters/IdParam' }],
        responses: {
          200: { description: 'Product', content: { 'application/json': { schema: { $ref: '#/components/schemas/Product' } } } },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      put: {
        tags: ['Products'],
        summary: 'Update a product',
        parameters: [{ $ref: '#/components/parameters/IdParam' }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                allOf: [
                  { $ref: '#/components/schemas/ProductRequest' },
                  { type: 'object', properties: { image: { type: 'string', format: 'binary' } } },
                ],
              },
            },
            'application/json': { schema: { $ref: '#/components/schemas/ProductRequest' } },
          },
        },
        responses: {
          200: {
            description: 'Updated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { message: { type: 'string' }, product: { $ref: '#/components/schemas/Product' } },
                },
              },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },

    '/api/products/{id}/toggle-status': {
      patch: {
        tags: ['Products'],
        summary: 'Toggle product active / inactive',
        parameters: [{ $ref: '#/components/parameters/IdParam' }],
        responses: {
          200: {
            description: 'Status toggled',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { message: { type: 'string' }, product: { $ref: '#/components/schemas/Product' } },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },

    // ── GRN ──────────────────────────────────────────────────────────────────

    '/api/grns': {
      get: {
        tags: ['GRN (Goods Received Notes)'],
        summary: 'List GRNs',
        parameters: [
          { $ref: '#/components/parameters/PageParam' },
          { $ref: '#/components/parameters/LimitParam' },
          { $ref: '#/components/parameters/SearchParam' },
          {
            name: 'status', in: 'query',
            schema: { type: 'string', enum: ['all', 'draft', 'confirmed'], default: 'all' },
          },
        ],
        responses: {
          200: {
            description: 'Paginated GRNs',
            content: {
              'application/json': {
                schema: {
                  allOf: [
                    { $ref: '#/components/schemas/Pagination' },
                    { type: 'object', properties: { data: { type: 'array', items: { $ref: '#/components/schemas/Grn' } } } },
                  ],
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['GRN (Goods Received Notes)'],
        summary: 'Create a GRN (draft)',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/GrnRequest' } } },
        },
        responses: {
          201: {
            description: 'GRN created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { message: { type: 'string' }, grn: { $ref: '#/components/schemas/Grn' } },
                },
              },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          422: { $ref: '#/components/responses/UnprocessableEntity' },
        },
      },
    },

    '/api/grns/{id}': {
      get: {
        tags: ['GRN (Goods Received Notes)'],
        summary: 'Get a single GRN (with items populated)',
        parameters: [{ $ref: '#/components/parameters/IdParam' }],
        responses: {
          200: { description: 'GRN', content: { 'application/json': { schema: { $ref: '#/components/schemas/Grn' } } } },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      put: {
        tags: ['GRN (Goods Received Notes)'],
        summary: 'Update a GRN (only while draft)',
        parameters: [{ $ref: '#/components/parameters/IdParam' }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/GrnRequest' } } },
        },
        responses: {
          200: {
            description: 'GRN updated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { message: { type: 'string' }, grn: { $ref: '#/components/schemas/Grn' } },
                },
              },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          422: { $ref: '#/components/responses/UnprocessableEntity' },
        },
      },
    },

    '/api/grns/{id}/confirm': {
      patch: {
        tags: ['GRN (Goods Received Notes)'],
        summary: 'Confirm a GRN — adds stock to products',
        description:
          'Transitions the GRN from `draft` to `confirmed`, increments `product.quantity` for each line item, ' +
          'and writes an `InventoryTransaction` record (type: addition).',
        parameters: [{ $ref: '#/components/parameters/IdParam' }],
        responses: {
          200: {
            description: 'GRN confirmed, stock updated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { message: { type: 'string' }, grn: { $ref: '#/components/schemas/Grn' } },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          422: { $ref: '#/components/responses/UnprocessableEntity' },
        },
      },
    },

    // ── STOCK ISSUES ─────────────────────────────────────────────────────────

    '/api/stock-issues': {
      get: {
        tags: ['Stock Issues'],
        summary: 'List stock issues',
        parameters: [
          { $ref: '#/components/parameters/PageParam' },
          { $ref: '#/components/parameters/LimitParam' },
          { $ref: '#/components/parameters/SearchParam' },
          {
            name: 'status', in: 'query',
            schema: { type: 'string', enum: ['all', 'draft', 'confirmed'], default: 'all' },
          },
        ],
        responses: {
          200: {
            description: 'Paginated stock issues',
            content: {
              'application/json': {
                schema: {
                  allOf: [
                    { $ref: '#/components/schemas/Pagination' },
                    { type: 'object', properties: { data: { type: 'array', items: { $ref: '#/components/schemas/StockIssue' } } } },
                  ],
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Stock Issues'],
        summary: 'Create a stock issue (draft)',
        description: 'Validates that each product has sufficient available stock before creating.',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/StockIssueRequest' } } },
        },
        responses: {
          201: {
            description: 'Stock issue created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { message: { type: 'string' }, issue: { $ref: '#/components/schemas/StockIssue' } },
                },
              },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          422: { $ref: '#/components/responses/UnprocessableEntity' },
        },
      },
    },

    '/api/stock-issues/{id}': {
      get: {
        tags: ['Stock Issues'],
        summary: 'Get a single stock issue (with items populated)',
        parameters: [{ $ref: '#/components/parameters/IdParam' }],
        responses: {
          200: { description: 'Stock issue', content: { 'application/json': { schema: { $ref: '#/components/schemas/StockIssue' } } } },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      put: {
        tags: ['Stock Issues'],
        summary: 'Update a stock issue (only while draft)',
        parameters: [{ $ref: '#/components/parameters/IdParam' }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/StockIssueRequest' } } },
        },
        responses: {
          200: {
            description: 'Stock issue updated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { message: { type: 'string' }, issue: { $ref: '#/components/schemas/StockIssue' } },
                },
              },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          422: { $ref: '#/components/responses/UnprocessableEntity' },
        },
      },
    },

    '/api/stock-issues/{id}/confirm': {
      patch: {
        tags: ['Stock Issues'],
        summary: 'Confirm a stock issue — deducts stock from products',
        description:
          'Re-validates stock availability, then transitions the issue to `confirmed`, ' +
          'decrements `product.quantity` for each line item, and writes an `InventoryTransaction` ' +
          'record (type: deduction).',
        parameters: [{ $ref: '#/components/parameters/IdParam' }],
        responses: {
          200: {
            description: 'Stock issue confirmed, stock deducted',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { message: { type: 'string' }, issue: { $ref: '#/components/schemas/StockIssue' } },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          422: { $ref: '#/components/responses/UnprocessableEntity' },
        },
      },
    },

  }, // end paths
}; // end swaggerSpec

module.exports = { swaggerUi, swaggerSpec };