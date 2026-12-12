// Pruebas E2E de Pulso Fit: recorren la aplicación real en el navegador como lo haría un usuario.
// Las APIs REST y GraphQL las responde MSW en el navegador (src/mocks/handlers.js), igual que en Jest.
// Cypress limpia localStorage y sessionStorage antes de cada prueba: todas parten con el plan vacío
// y el simulador del backend en "Normal", así que cada prueba es independiente de las demás.

describe('Pulso Fit - Pruebas E2E con MSW', () => {
  it('muestra el inicio con el menú y las categorías obtenidas de la API REST', () => {
    cy.visit('/')

    cy.contains('header a', 'Pulso Fit').should('be.visible')
    cy.get('header nav').within(() => {
      cy.contains('a', 'Inicio').should('be.visible')
      cy.contains('a', 'Entrenamientos').should('be.visible')
      cy.contains('a', 'Mi plan').should('be.visible')
    })
    cy.contains('h2', 'Entrena con un plan y sigue tu progreso').should('be.visible')

    // Accesos por categoría generados desde GET /api/entrenamientos
    cy.contains('h3', 'Categorías').parent().find('ul li').should('have.length', 4)

    // Al elegir una categoría se abre el listado ya filtrado
    cy.contains('a', 'Fuerza (3)').click()
    cy.location('search').should('eq', '?categoria=Fuerza')
    cy.porTestId('tarjeta-entrenamiento').should('have.length', 3)
    cy.get('[aria-label="Filtrar por categoría"]').contains('button', 'Fuerza').should('have.attr', 'aria-pressed', 'true')
  })

  it('lista los entrenamientos con título, duración y categoría, y permite filtrarlos, buscarlos y ordenarlos', () => {
    cy.visit('/')
    cy.get('header nav').contains('Entrenamientos').click()

    // Listado completo con los datos pedidos por la actividad
    cy.contains('9 entrenamientos encontrados').should('be.visible')
    cy.porTestId('tarjeta-entrenamiento').should('have.length', 9)
    cy.porTestId('tarjeta-entrenamiento').first().within(() => {
      cy.contains('h3', 'Trote por intervalos').should('be.visible')
      cy.contains('30 min').should('be.visible')
      cy.contains('Cardio').should('be.visible')
    })

    // Filtro por categoría
    cy.get('[aria-label="Filtrar por categoría"]').contains('button', 'HIIT').click()
    cy.contains('2 entrenamientos encontrados').should('be.visible')
    cy.porTestId('tarjeta-entrenamiento').each(tarjeta => cy.wrap(tarjeta).should('contain', 'HIIT'))

    // Búsqueda por texto (sin tildes ni mayúsculas) sobre todas las categorías
    cy.get('[aria-label="Filtrar por categoría"]').contains('button', 'Todas').click()
    cy.get('input[type="search"]').type('GLUTEOS')
    cy.contains('1 entrenamiento encontrado').should('be.visible')
    cy.porTestId('tarjeta-entrenamiento').should('contain', 'Piernas y glúteos')

    // Búsqueda sin resultados y limpieza de filtros
    cy.get('input[type="search"]').clear().type('natación')
    cy.contains('No hay entrenamientos que coincidan con los filtros seleccionados.').should('be.visible')
    cy.contains('button', 'Limpiar filtros').click()
    cy.porTestId('tarjeta-entrenamiento').should('have.length', 9)

    // Orden por duración
    cy.contains('label', 'Ordenar:').find('select').select('Menor duración')
    cy.porTestId('tarjeta-entrenamiento').first().should('contain', 'Estiramiento post entrenamiento')
    cy.contains('label', 'Ordenar:').find('select').select('Mayor duración')
    cy.porTestId('tarjeta-entrenamiento').first().should('contain', 'Fuerza tren superior')
  })

  it('abre el detalle de un entrenamiento con sus ejercicios, repeticiones y calorías obtenidos por GraphQL', () => {
    cy.visit('/entrenamientos')
    cy.contains('[data-testid="tarjeta-entrenamiento"]', 'Fuerza tren superior').contains('a', 'Ver ejercicios').click()

    // Datos generales desde GET /api/entrenamientos/fuerza-tren-superior
    cy.location('pathname').should('include', '/entrenamientos/fuerza-tren-superior')
    cy.porTestId('detalle-entrenamiento').within(() => {
      cy.contains('h2', 'Fuerza tren superior').should('be.visible')
      cy.contains('45 min · Nivel intermedio').should('be.visible')
      cy.contains('Mancuernas').should('be.visible')
    })

    // Ejercicios desde la consulta GraphQL ObtenerEjercicios
    cy.contains('4 ejercicios').should('be.visible')
    cy.porTestId('tabla-ejercicios').find('tbody tr').should('have.length', 4)
    cy.porTestId('tabla-ejercicios').find('tbody tr').first().within(() => {
      cy.contains('Press de banca con mancuernas').should('be.visible')
      cy.contains('4 × 10 rep.').should('be.visible')
      cy.contains('60 kcal').should('be.visible')
    })
    cy.porTestId('total-calorias').should('have.text', '185 kcal')

    // Un entrenamiento sin ejercicios registrados muestra su mensaje
    cy.contains('a', 'Volver a entrenamientos').click()
    cy.contains('[data-testid="tarjeta-entrenamiento"]', 'Estiramiento post entrenamiento').contains('a', 'Ver ejercicios').click()
    cy.contains('Este entrenamiento aún no tiene ejercicios registrados.').should('be.visible')
  })

  it('agrega un entrenamiento al plan, registra sesiones y mantiene el progreso al recargar', () => {
    cy.abrirEntrenamiento('hiit-tabata')
    cy.porTestId('total-calorias').should('have.text', '225 kcal')

    // Agregar al plan: el menú muestra el contador
    cy.porTestId('agregar-plan').click()
    cy.porTestId('en-plan').should('contain', 'Este entrenamiento está en tu plan')
    cy.porTestId('contador-plan').should('have.text', '1')

    // Ir a "Mi plan" y registrar dos sesiones (2 × 20 min y 2 × 225 kcal)
    cy.contains('a', 'Ir a mi plan →').click()
    cy.location('pathname').should('include', '/mi-plan')
    cy.porTestId('item-plan').should('have.length', 1).and('contain', 'HIIT Tabata')
    cy.contains('button', '✓ Registrar sesión').click().click()
    cy.porTestId('sesiones-item').should('have.text', '2 sesiones completadas')
    cy.porTestId('resumen-plan').should('contain', '40 min').and('contain', '450 kcal')
    cy.porTestId('meta-semanal').should('have.text', '2 de 4 sesiones')

    // El plan se guarda en localStorage: sigue ahí después de recargar
    cy.reload()
    cy.porTestId('sesiones-item').should('have.text', '2 sesiones completadas')

    // Deshacer la última sesión y quitar el entrenamiento deja el plan vacío
    cy.contains('button', 'Deshacer última').click()
    cy.porTestId('sesiones-item').should('have.text', '1 sesión completada')
    cy.get('button[aria-label="Quitar HIIT Tabata del plan"]').click()
    cy.porTestId('plan-vacio').should('be.visible')
    cy.porTestId('contador-plan').should('not.exist')
  })

  it('con dos entrenamientos en el plan, quitar uno mantiene el otro con sus sesiones y recalcula los totales', () => {
    // Se agregan HIIT Tabata (20 min, 225 kcal) y Fuerza tren superior (45 min, 185 kcal)
    cy.abrirEntrenamiento('hiit-tabata')
    cy.porTestId('agregar-plan').click()
    cy.abrirEntrenamiento('fuerza-tren-superior')
    cy.porTestId('agregar-plan').click()
    cy.porTestId('contador-plan').should('have.text', '2')

    // Una sesión de cada uno: 20 + 45 = 65 min y 225 + 185 = 410 kcal
    cy.get('header nav').contains('Mi plan').click()
    cy.porTestId('item-plan').should('have.length', 2)
    cy.contains('[data-testid="item-plan"]', 'HIIT Tabata').contains('button', '✓ Registrar sesión').click()
    cy.contains('[data-testid="item-plan"]', 'Fuerza tren superior').contains('button', '✓ Registrar sesión').click()
    cy.porTestId('resumen-plan').should('contain', '1 h 5 min').and('contain', '410 kcal')
    cy.porTestId('meta-semanal').should('have.text', '2 de 4 sesiones')

    // Al quitar HIIT Tabata, Fuerza tren superior sigue con su sesión y los totales bajan a 45 min y 185 kcal
    cy.get('button[aria-label="Quitar HIIT Tabata del plan"]').click()
    cy.porTestId('item-plan').should('have.length', 1)
    cy.contains('[data-testid="item-plan"]', 'Fuerza tren superior')
      .find('[data-testid="sesiones-item"]').should('have.text', '1 sesión completada')
    cy.porTestId('resumen-plan').should('contain', '45 min').and('contain', '185 kcal').and('not.contain', '410 kcal')
    cy.porTestId('meta-semanal').should('have.text', '1 de 4 sesiones')
    cy.porTestId('contador-plan').should('have.text', '1')
  })

  it('muestra un error cuando el servidor responde 500 y se recupera al reintentar', () => {
    cy.visit('/entrenamientos')
    cy.porTestId('tarjeta-entrenamiento').should('have.length', 9)

    // Simulador del pie de página: MSW responderá con error 500 a todas las peticiones
    cy.get('footer select').select('error500')
    cy.reload()

    cy.get('[role="alert"]')
      .should('contain', 'El servidor tuvo un problema')
      .and('contain', 'Error 500: el servidor no pudo procesar la solicitud.')
    cy.porTestId('tarjeta-entrenamiento').should('not.exist')

    // El servidor vuelve a responder normal y el usuario reintenta
    cy.get('footer select').select('normal')
    cy.contains('button', 'Reintentar').click()
    cy.get('[role="alert"]').should('not.exist')
    cy.porTestId('tarjeta-entrenamiento').should('have.length', 9)
  })

  it('informa cuando un entrenamiento o una página no existen', () => {
    // Entrenamiento inexistente: la API REST responde 404 y no se ofrece reintentar
    cy.visit('/entrenamientos/maraton-lunar')
    cy.get('[role="alert"]')
      .should('contain', 'No encontramos lo que buscas')
      .and('contain', 'El entrenamiento "maraton-lunar" no existe')
    cy.get('[role="alert"]').contains('button', 'Reintentar').should('not.exist')
    cy.get('[role="alert"]').contains('a', 'Volver a entrenamientos').click()
    cy.porTestId('tarjeta-entrenamiento').should('have.length', 9)

    // Ruta que no existe en la aplicación
    cy.visit('/rutina/secreta')
    cy.contains('h2', 'Página no encontrada').should('be.visible')
    cy.contains('a', 'Volver al inicio').click()
    cy.contains('h2', 'Entrena con un plan y sigue tu progreso').should('be.visible')
  })
})
