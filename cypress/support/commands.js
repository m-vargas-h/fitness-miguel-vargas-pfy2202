// Comandos personalizados de Cypress para las pruebas E2E de Pulso Fit

// Busca elementos por su atributo data-testid (selector resistente a cambios de estilos o textos).
// Uso: cy.porTestId('tarjeta-entrenamiento')
Cypress.Commands.add('porTestId', (testId) => cy.get(`[data-testid="${testId}"]`))

// Abre el detalle de un entrenamiento y espera a que carguen sus ejercicios (consulta GraphQL).
// Uso: cy.abrirEntrenamiento('hiit-tabata')
Cypress.Commands.add('abrirEntrenamiento', (id) => {
  cy.visit(`/entrenamientos/${id}`)
  cy.porTestId('tabla-ejercicios').should('be.visible')
})
