---
title: "Älykästä digikaavoituksen muutosmyötärintaa"
date: "2026-12-08"
author: "Ilkka Rinne"
authorSlug: "ilkka-rinne"
excerpt: "Kaavatietomalli.fi-sivusto on vihdoin julki. Ilkka perustelee tarvetta kuntajärjestelmien väliselle kaavatiedon standardoinnille."
tags: ["Ryhti", "standardointi", "kuntajärjestelmät"]
category: "journal"
pinned: true
coverImage: "IOR_0360.png"
coverImageCaption: "Putkeen menee, valokuva Ilkka Rinne"
---

Tämä on Kaavatietoblogin ensimmäinen varsinainen postaus, jihuu!. Kaavatietomalli.fi-palvelun päätarkoituksena on jakaa tietoa tietomallimuotoisesta kaavoituksesta Suomessa ja ulkomailla sekä toimia sidosryhmäriippumattomana foorumina alueidenkäytön digitalisaatioon liittyvien hyvin ideoiden ja rakentavan kritiikin esittämiselle. Palvelu sisältää kattavat tietopaketit niin Suomen tietomallimuotoiseen [kaavoitukseen liittyvästä lainsäädännöstä](/lainsaadanto), valtakunnallisen [Kaavatietomallin määrittelystä](/kaavatietomalli) kuin [Ryhti-järjestelmästäkin](/ryhti-jarjestelma). Työkalut-valikosta puolestaan löytyvät selaimet [kaavatietomallin](/data-model/rytj-kaava) ja [sitovan tonttijaon tietomallin](/data-model/ryhti-tont) ja koodistojen tarkasteluun luokkakaavioineen ja hakutoimintoineen. Lisäksi saman valikon alta löytyy [kaavasuunnitelman validointityökalu](/validate/spatialPlan) ja Ryhti-järjestelmään rajapintapalvelujen avulla kytketty [asema- ja yleiskaavojen karttaselain](/planExplorer/).

Suomalaisen digitaalisen kaavatiedon historiakatsauksen ensimmäiset artikkelit julkaistaan piakkoin ja sarja täydentyy pikkuhiljaa kiinnostavilla poiminnoilla muun muassa KuntaGML-tietomallien alkutaipaleesta ja Ryhti-hankkeen eri kehitysprojekteista. Ajankohtaisia uutisia ja uusia näkökulmia tietomallimuotoisen kaavoituksen aihepiiristä julkaisemme enemmän kuin mielellämme, lähetä ajatuksesi toimituskunnalle osoitteeseen toimitus-kaavatietomalli@kaavatietomalli.fi.

Olen itse ollut mukana Suomen kaavatietomallin suunnittelussa ja sen käytännön toteuttamisessa vuodesta 2018 lähtien ja työskennellyt monien alan asiantuntijoiden ja kanssa vuosien varrella. On ollut hienoa olla tekemässä ja näkemässä tietomallimuotoisen kaavasuunnittelun etenemistä Ryhti-hankkeiden eteenpäin puskemina. Mielestäni asiaan liittyvässä keskustelussa ja viestinnässä keskitytään kuitenkin liikaa valtakunnalliseen Ryhti-järjestelmään: puhujasta riippuen sitä kehuen tai haukkuen. 

Minusta ei vaikuta siltä, että Ryhti-järjestelmästä olisi tulossa Sanna Marinin hallitusohjelman kirjauksen mukainen rakennetun ympäristön tietovaranto ja tietoalusta, "joihin maankäyttöä ja rakentamista koskevat päätökset ja prosessit tukeutuvat". Kuntakentällä Ryhti-järjestelmää tunnutaan varsin laajasti pidettävän pikemminkin kopiorekisterinä, johon viedään kaava- ja rakennustietoa siltä osin kuin on pakko ja sillä tarkkudella kuin Ryhti-järjestelmän tietomalli mahdollistaa. Toki tässäkin muodossa valtakunnallien, yhdenmukaiset alueidensuunnittelun ja rakentamisen tietovarannot ovat hyödyllisiä ja arvokkaita, mutta en ole vielä kuullut yhdenkään kunnan aikovan itse käyttää Ryhti-järjestelmää näiden tietojen master-tietona.

Ryhti-järjestelmään keskittymisen sijaan haluan suunnata ajattelua siihen, miten alueidensuunnittelutiedon tuottaminen standardoidussa tietomallimuodossa mahdollistaa toimivammat ja tehokkaamman suunnitelutyön ja sen tulosten moninkertaisen hyödyntämisen kuntien ja maakuntien sisäisissä prosesseissa. Samojen suunnitelmien tarkastelu ja kommentointi eri käyttäjäryhmien ohjelmistoissa kaavaprosessien aikana, suoraan kaavakohteisiin kohdistetut osallisten nähtävilläolokommentit, suoraan rakenteisesta kaavatiedosta johdetut tilastotiedot ja puoliautomaattinen rakentamislupahakemuksen kaavanmukaisuuden tarkistus ovat vain muutamia esimerkkejä käyttötapauksista, joissa Ryhti-järjestelmää ei oikeastaan tarvita lainkaan.

Keskeinen kanto tietomallikaavojen kaskessa on kuitenkin se, että Suomessa ei ole olemassa kuntajärjestelmien väliseen tiedonvaihtoon suunniteltua ja sen tarpeeet täyttävää kaavatiedon tietomallin standardia, vaikka sille olisi huutava tarve. Meneillään on parhaillaan useita kaavoituksen ja kiinteistönmuodostuksen suunnitteluohjelmistojen hankintoja, joissa vaaditaan Ryhti-yhteensopivuutta, kun todellisuudessa kunnissa tarvittaisiin kuntajärjestelmiä, jotka kykenevät vaihtamaan rikasta tietomallimuotoista kaavasuunnitelmatietoa keskenään. Ryhti-järjestelmän Kaava-JSON ei tähän riitä, eikä se ole siihen edes tarkoitettu.

Paikkatiedon standardointiin liittyvän kansainvälisen kokemukseni myötä tiedän että tarvittavien tietomäärittelyjen aikaansaaminen asiasta innostuneella ja asiantuntevalla työryhmän paneutuneella yhteistyöllä on täysin mahdollista. Pitää vain luoda työlle suotuisat puitteet ja mahdollistaa alan parhaiden asiantuntijoiden osallistuminen niin alan ohjelmistotoimittajista, kuntasektorin käytännön tekijöistä kuin konsultointiyrityksistäkin. Pitää ymmärtää kaavoituksen ja digitaalisten rakentamislupaprosessien kansainvälistä kehitystä ja tehdä toteutusratkaisuja, jotka auttavat suomalaisia ohjelmistoyrityksiä viemään tuotteitaan myös kansainvälisille markkinoille. Pitää olla sopiva sekoitus idealismia ja maanläheisyyttä. ja aimo annos kompromissientekohalukkuutta.

Tästä vuodatuksesta voi ehkä päätellä, että suhtaudun aiheeseen aavistuksen intohimoisesti. Toivon, että Kaavatietomalli.fi -palvelu voi osaltaa auttaa viemään tietomallimuotoisen kaavatiedon kehitystä ja soveltamista eteenpäin. Sydämellisesti tervetuloa mukaan keskusteluun!
