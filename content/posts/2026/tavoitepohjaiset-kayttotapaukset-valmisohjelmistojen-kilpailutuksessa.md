---
title: "Parempi osuvuus valmisohjelmistojen hankintaan tavoitepohjaisten käyttötapausten avulla"
date: "2026-12-21"
author: "Ilkka Rinne"
authorSlug: "ilkka-rinne"
excerpt: "Valmisohjelmistona hankittavan suunnitteluohjelmiston toiminnallisten vaatimusten lista voi kannattaa korvata kokonaan tavoitepohjaisten käyttötapausten kuvauksilla"
tags: ["kilpailutus", "hankinta", "vaatimukset", "käyttötapaukset"]
category: "journal"
coverImage: "IOR_2273.png"
coverImageCaption: "Just. Valokuva Ilkka Rinne"
---
Ryhti-lainsäädännön siirtymäajan 1.1.2029 kova deadline aiheuttaa nyt kovaa kuhinaa monessa kunnassa: suunnittelujärjestelmät kannattaisi varmaankin kilpailuttaa uudelleen mitä pikimmin, jotta ehditään saadaan varmasti saamaan uusien tietomallimuotoisen kaavoituksen ja tonttijaon vaatimusten mukainen suunnitteluohjelmisto käyttöön ajoissa. Kilpailutus on kuitenkin melko iso urakka niin pienille kuin suurillekin kunnille, joten vaatimusmäärittely pitäisi saada kertaheitolla lähelle napakymppiä, koska kuntien asiantuntijoilla on yleensä pikkasen muutakin tekemistä kuin istua vaatimusmäärittelytyöpajoissa.

Tavoitepohjaisten **käyttötapauskuvausten (case)** käyttäminen valmisjärjestelmän hankinnan vaatimusmäärittelyssä muuttaa kilpailutuksen pelkkien ominaisuuslistojen tarkistamisesta objektiiviseksi arvioinniksi siitä, kuinka hyvin tarjotut järjestelmät, ja niihin tehtävät räätälöinnit, todella tukevat kuntakäyttäjien jokapäiväisiä työnkulkuja. Käyttötapauskuvausten avulla voidaan järjestelmäriippumattomasti kuvata käyttäjien ja siten koko tilaavan organisaation toiminnan ydintiedot. Hankinnan onnistumisen kannalta ei kuitenkaan ole samantekevää millaisina käyttötapaukset kerätään kuvataan.

Usein valmisohjelmistoina hankittavien ohjelmistojen kilpailutuksissa hankittavan ohjelmiston toiminnalliset vaatimukset kuvataan laajoina laatimusluetteloina, joissa tilaaja on koonnut vaatimukset pääosin kysymällä mitä toiminnallisuuksia nykyisten järjestelmien käyttäjät haluaisivat olevan myös uudessa järjestelmässä, ja mitä mahdollisesti jossain muissa järjestelmissä olevia toiminnallisuuksia käyttäjät haluaisivat uuteen järjestelmään. Tilaaja näkee paljon vaivaa lajitellakseen tämän toiveiden tynnyrin vähimmäisvaatimuksiin, kilpailutuksessa pisteytettäviin vertailuperusteisiin, ja vaatimuksiin, joiden vaatimisessa ei tunnu olevan järkeä, koska mikään toimittaja ei pysty niitä vakiona tarjoamaan.

Vaatimuslistojen tueksi hankinnan materiaaleihin voidaan sisällyttää myös korkean tason prosessikuvauksia (ilman toimintotasoa) ja mahdollisesti käyttötapauskuvauksia, joista molemmat on parhaassa tapauksessa kytketty vaatimusluettelon riveihin. Tämä auttaa toimittajaa ymmärtämään vaatimusten perustelut paremmin kuin pelkkä vaatimusteksti, mutta

### Erilaiset käyttötapausmuodot valmisohjelmiston vaatimusmäärittelyssä

Käyttötapauskuvausten tuottaminen ja sisällyttäminen hankintamateriaaliin on askel oikeaan suuntaan, mutta kaikki tavat kuvata käyttötapauksia eivät ole yhtä käyttökelpoisia hankittavan valmisohjelmiston vaatimusmäärittelynä. Kun nykyisten järjestelmien käyttäjia tai heidän esihenkilöitänsä pyydetään kirjoittamaan vaadittavaa toiminnallisuutta kuvaavia käyttötapauksia, on usein tuloksena nykyjärjestelmän tai useiden eri nykyjärjestelmien toiminnallisuuksien kuvaus kirjoitettuna käyttötapausmuotoon.

Kun vaatimusluettelo pohjautuu vahvasti nykyjärjestelmien toimintoihin, on hankinnan lopputuloksena joko nykyinen järjestelmä uusin hinnoin ja muutamin lisäkustomoinnein tai sen vahvin kilpailija, jonka ominaisuudet vastaavat (lisähintaisin kustomoinnein) pitkälti nykyjärjestelmän toiminnallisuuksia. Kun hankinnalla halutaan saada eri toimittajien ohjelmistojen parhaat ratkaisut vertailuun, tulee käyttötapaukset kuvata käyttäjien tavoitteisiin, ei nykytoiminnallisuuksiin perustuen.

Seuraavassa taulukossa on vertailtu muutamia yleisesti käytettyjä käyttötapauskuvauksten muotoja keskenään vaatimusmäärittelyn näkökulmasta:

| Vertailukohta | Perinteinen käyttötapaus (Use Case, Ivar Jacobson) | Ketterät käyttäjätarinat (User Stories) | Tavoitepohjaiset käyttötapauskuvaukset (Cases) |
| :---- | :---- | :---- | :---- |
| **Mitä kuvataan** | Käyttäjän ja järjestelmän välinen askel askeleelta etenevä vuorovaikutus (esim. klikkaukset ja hakupainikkeet). Kuvaa valmista ratkaisua ratkaistavan ongelman sijaan. | Yksittäisiä toimintoja tarinamuodossa ("Käyttäjänä haluan ominaisuuden X, jotta Y"), usein ilman riittävää tavoitteen tai tilanteen kuvausta. | Konkreettinen työtilanne, käyttäjän tavoite, ratkaistava ongelma ja todelliset lähtötiedot toteuttavasta järjestelmästä riippumattomasti. |
| **Toimittajan vastaus tarjouksessa** | Toimittaja joutuu joko hinnoittelemaan räätälöinnin täsmälleen kuvattujen askelten mukaiseksi tai ehdottamaan poikkeamia, joita on vaikea vertailla. | Tulkinnanvaraisia arvioita; kriittiset taustatiedot ja poikkeustilanteet jäävät auki vasta käyttöönottovaiheeseen. | Toimittajan on osoitettava konkreettisesti, miten tarjottu järjestelmä ratkaisee koko työtilanteen alusta loppuun. |
| **Yliräätälöinnin riski** | Korkea: lukitsee käyttöliittymän ja työnkulun etukäteen (usein vanhan järjestelmän kaltaiseksi), mikä pakottaa räätälöimään valmisjärjestelmää. | Korkea: tilannetiedon puute estää arvioimasta, riittääkö valmisjärjestelmän vakio-ominaisuus sellaisenaan. | Matala: koska ratkaisutapaa ei lukita etukäteen, toimittaja voi esittää oman tuotteensa kustannustehokkaimman vakioratkaisun. |
| **Arvo demossa ja vertailussa** | Rajallinen: testaa vain ennalta arvattua käyttötapaa eikä paljasta, olisiko valmisjärjestelmän oma työnkulku sujuvampi. | Matala: liian yleisluontoisia ja datattomia todenmukaiseen simulointiin tai tasapuoliseen pisteytykseen. | Korkea: toimii suoraan objektiivisena testikäsikirjoituksena, jolla mitataan järjestelmän todellista hyödyllisyyttä ja työn sujuvuutta. |


### Viisi syytä käyttää tavoitepohjaisia käyttötapauskuvauksia

**1\. Vältetään lukitsemasta ratkaisua etukäteen ja maksamasta turhista räätälöinneistä**

Perinteiset käyttötapaukset (Ivar Jacobsonin *use case* \-malli) kuvaavat käyttäjän ja järjestelmän välisen vuorovaikutuksen askel askeleelta – eli ne sisältävät jo valmiin oletuksen käyttöliittymästä ja työnkulusta. Valmisjärjestelmän hankinnassa tämä on kallista: jos hankintamäärittely lukitsee etukäteen, mitä painikkeita ja työvaiheita järjestelmässä on oltava, toimittajat joutuvat hinnoittelemaan räätälöintejä kunnan vanhan toimintatavan kopioimiseksi. Tavoitepohjainen tapauskuvaus jättää vuorovaikutuksen ja nykyprosessin tietoisesti pois ja kuvaa vain käyttäjän **tavoitteen, lähtötilanteen ja ratkaistavan ongelman**. Kun määrittely on järjestelmäriippumaton, kukin toimittaja voi esittää oman tuotteensa luontevimman ja kustannustehokkaimman vakioratkaisun.

**2\. Muutetaan toimittajademot myyntipuheista tasapuoliseksi ja objektiiviseksi vertailuksi**  

Tyypillisessä kilpailutuksessa toimittajat vastaavat "Kyllä" lähes kaikkiin vaatimustaulukon kohtiin ja esittelevät demossa järjestelmän parhaita puolia ilman yhteyttä kunnan arkeen. Kun tapauskuvaukset liitetään tarjouspyyntöön, toimittajia voidaan vaatia suorittamaan **simulointipohjainen arviointi** kunnan omilla tapauksilla ja realistisella datalla. Tämä paljastaa heti eron sen välillä, onko ominaisuus *teknisesti olemassa* vai *oikeasti käyttökelpoinen*:

* **Hyödyllisyys:** Päästäänkö tavoitteeseen järjestelmän avulla vai joudutaanko turvautumaan erillisiin taulukoihin tai sähköposteihin?  
* **Tehokkuus:** Kuinka monta turhaa klikkausta, näkymän vaihtoa tai kiertotietä työ vaatii?  
* **Kuormittavuus:** Joutuuko työntekijä kirjoittamaan tietoja paperille muistiin vertaillakseen vaihtoehtoja?

Toisin kuin subjektiivinen "käytettävyyden pisteytys", konkreettisen tapauksen läpikäynnissä paljastuneet puutteet ovat objektiivisia ja helposti perusteltavia myös julkisen hankinnan päätöksenteossa.

**3\. Paljastetaan piilevät räätälöintikustannukset *ennen* sopimuksen allekirjoittamista**

Käyttäjätarinoista ("Esihenkilönä haluan kuukausiraportin...") puuttuvat aidot tiedot ja poikkeustilanteet, jolloin väärinkäsitykset paljastuvat vasta käyttöönottovaiheessa lisälaskuina. Tavoitepohjaiset tapauskuvaukset sisältävät aina **tilatiedot** (konkreettiset, anonymisoidut esimerkkitiedot) sekä **variaatiot** (vaihtoehtoiset tilanteet). Realistinen data pakottaa toimittajan todistamaan, että valmisjärjestelmän tietomalli todella taipuu kunnan arjen vaatimuksiin.

**4\. Karsitaan turhat räätälöinnit ja pidetään kustannukset kurissa**  

Hankintavalmistelussa vaatimuslistoihin kertyy helposti "varmuuden vuoksi" \-toiveita ja yksittäisten tahojen lempiominaisuuksia. Tapauskuvaukset toimivat tehokkaana suodattimena: jos toivottua räätälöintiä ei voida kytkeä mihinkään aitoon työtilanteeseen, sitä ei todennäköisesti tarvita. Harvinaiset poikkeustapaukset taas tunnistetaan ajoissa, jolloin niiden vuoksi ei räätälöidä koko järjestelmää kalliisti, vaan ne voidaan ratkaista kevyemmin – esimerkiksi lomakkeella, Excel-viennillä tai manuaalisella toimintatavalla.

**5\. Vähemmän määrittelytyötä, selkeämpi kokonaiskuva**  

Moni pelkää tapauskuvausten kirjoittamisen olevan työläämpää kuin taulukon laatimisen. Käytännössä **alle kymmenen** huolella valittua, tyypillistä ja kriittistä tapauskuvausta riittää kattamaan järjestelmän keskeisen toiminnan. Kuvaukset ovat tiiviitä, ymmärrettäviä sekä kunnan johdolle että toimittajille, ja ne toimivat myöhemmin suoraan järjestelmän hyväksymistestauksen pohjana.


### Miten tavoitepohjaisia käyttötapauksia kerätään?

Tavoitepohjaisten tapauskuvausten kerääminen kuntaorganisaatiossa alkaa kokonaiskuvan muodostamisella. Hankkeen päättäjät ja omistajat määrittelevät hankinnan strategiset tavoitteet, reunaehdot sekä sen, mitkä käyttäjäryhmät ja työtehtävät ovat kunnan toiminnan kannalta kriittisimpiä. Toimialan asiantuntijat tuntevat viralliset prosessit ja säädökset, mutta todellinen kuva arjesta saadaan vain tapaamalla varsinaisia loppukäyttäjiä: sekä kokeneita superkäyttäjien osaajia että tavallisia tallaajia. Käyttäjät kannattaa tavata yksitellen. Esihenkilöä ja alaista ei kannata haasteátella samalla kertaa, koska muuten työn todelliset pullonkaulat ja epäviralliset kiertotiet eivät tule avoimesti esiin.

Tehokkain tapa tunnistaa aidot tapaukset on mennä neuvotteluhuoneen sijaan työntekijöiden omaan työympäristöön tekemään **käyttäjähavainnointia** tai **kontekstuaalisia haastatteluja**. Ihmisten todellinen toiminta heidän omassa työympäristössäätuttaa paljon luotettavamman kuvan heidän työpäivästään kuin heidän kertomuksensa siitä, miten virallisen ohjeistuksen mukaan pitäisi toimia. Haastattelijan kannattaa ottaa "kesäharjoittelijan asenne": pyytää työntekijää näyttämään konkreettisesti, miten hän hoiti viimeisimmän vastaavan työtilanteen alusta loppuun, kuten olisi itse noviisina oppimassa miten kokenut osaaja tekee työtä. Kannattaa varoa neuvomasta ja ohjaamasta käyttäjää, ellei sitten halua päätyä IT-tukihenkilöksi. Jos työntekijä ehdottaa suoraan yksittäisiä järjestelmäominaisuuksia tai vanhan järjestelmän painikkeita, keskustelun voi ohjata kysymyksillä takaisin siihen, mitä lopputulosta hän tilanteessa oikeasti tavoittelee. Yleiset selostukset ja työkalujen esittelyt voi kiinnittää kysymällä esimerkiksi milloin käyttäjä viimeksi käytti tätä toimintoa, mihin tehtävään se liittyi, ja miten tapahtumat tuolloin etenivät. Pääset asteittain lähemmäksi käyttäjän motivaatiota ja tavoitetta kysymällä **miksi** hän toimi tilanteessa kuvaamallaan tavalla.

Havainnot kiteytetään kirjallisiksi käyttötapauskuvauksiksi heti käynnin jälkeen, kun yksityiskohdat ovat vielä tuoreessa muistissa. Tässä vaiheessa nykyinen, vanhaan järjestelmään sidottu työnkulku erotetaan ja karsitaan pois, ja kuvaukseen jätetään vain käyttäjän tavoite, tilanteen ongelma sekä työn tekemiseen tarvittavat aidot **tilatiedot** tarvittaessa  anonymisoituina tietosuojan varmistamiseksi. Kuntaorganisaatiossa ei tarvitse kerätä kymmeniä tai satoja tapauksia: tyypillisesti **alle kymmenen** tyypillistä, kriittistä ja haastavaa tapausta riittää kattamaan hankittavan järjestelmän ydintoiminnan. Lopuksi tapaukset käydään läpi toimialan johdon ja asiantuntijoiden kanssa, jotta varmistetaan niiden edustavuus, ja erotellaan harvinaiset poikkeustapaukset kevyemmin ratkaistaviksi.

### Miten tämä yhdistetään julkisen hankinnan vaatimuksiin?

Tapauskuvaukset eivät korvaa koko tarjouspyyntöä, vaan paras tulos saadaan **yhdistelmämallilla**:

* **Tiivis vaatimustaulukko** pidetään ehdottomille ei-toiminnallisille, teknisille ja lakisääteisille vaatimuksille (tietosuoja, tietoturva, integraatiot, saavutettavuus, palvelutasot).  
* **5–10 tavoitepohjaista tapauskuvausta** (variaatioineen) korvaavat pitkät toiminnalliset vaatimuslistat. Toimittajia pisteytetään sen perusteella, kuinka sujuvasti valmisjärjestelmä tukee näitä tilanteita suoraan vakiona – ja mahdolliset puutteiden korjaamiseen vaadittavat räätälöinnit hinnoitellaan avoimesti mukaan vertailuhintaan.

Lisätietoa tavoitepohjaisista tavoitekuvauksista (englanniksi): Karri-Pekka Laakso, Tiina Härkönen, Kari Riihelä: [Interaction Design Academy Handbook](https://www.researchgate.net/publication/395471696_Interaction_Design_Academy_Handbook), Reaktor, 2025. ISBN 978-952-88-0348-5 (PDF)