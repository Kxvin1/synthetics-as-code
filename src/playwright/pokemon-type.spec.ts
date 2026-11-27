import { test, expect } from '@playwright/test'

// Your second check: find Pikachu in the API, follow its form link, and confirm its type is electric.

const baseUrl = 'https://pokeapi.co/api/v2/'

test('get favorite pokemon and verify type', async ({ request }) => {
  let favoritePokemon: { name: string; url: string } | undefined
  let pokemonFormURL = ''

  await test.step('get favorite pokemon', async () => {
    const response = await request.get(`${baseUrl}pokemon?limit=50&offset=0`)
    await expect(response).toBeOK()

    const data = await response.json()
    favoritePokemon = data.results.find((pokemon: { name: string }) => pokemon.name === 'pikachu')
    expect(favoritePokemon, 'pikachu should be in the first 50 results').toBeDefined()
  })

  await test.step('get pokemon form', async () => {
    const response = await request.get(favoritePokemon!.url)
    await expect(response).toBeOK()

    const pokemon = await response.json()
    // `forms` is a list, so the form's link is on its first entry.
    pokemonFormURL = pokemon.forms[0].url
  })

  await test.step('verify pokemon type', async () => {
    const response = await request.get(pokemonFormURL)
    await expect(response).toBeOK()

    const pokemonForm = await response.json()
    // Each entry in `types` is an object like { slot, type: { name, url } }, so compare the name.
    const pokemonType = pokemonForm.types[0].type.name
    expect(pokemonType).toBe('electric')
  })
})
