export interface AresAddress {
  kodStatu?: string;
  nazevStatu?: string;
  nazevObce?: string;
  nazevUlice?: string;
  cisloDomovni?: number;
  cisloOrientacni?: number;
  psc?: number;
  textovaAdresa?: string;
}

export interface AresCompany {
  ico: string;
  obchodniJmeno: string;
  dic?: string;
  sidlo?: AresAddress;
}

export async function fetchCompanyByIco(ico: string): Promise<AresCompany | null> {
  if (!/^\d{8}$/.test(ico)) {
    throw new Error('Invalid IČO format. Must be 8 digits.');
  }

  try {
    const response = await fetch(`https://ares.gov.cz/vystupy-rest/rest/ekonomicke-subjekty/${ico}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error(`ARES API error: ${response.statusText}`);
    }

    const data = await response.json();
    return {
      ico: data.ico,
      obchodniJmeno: data.obchodniJmeno,
      dic: data.dic,
      sidlo: data.sidlo
    };
  } catch (error) {
    console.error('Error fetching from ARES:', error);
    throw error;
  }
}
