'use strict';

(function generateDocumentation() {
        const fs = require('node:fs')
        const path = require('node:path')

        process.chdir(path.resolve(__dirname, '..'))

        const pages = []

        function page(group, id, title, description, code) {
            if (pages.some(item => item.id === id)) {
                throw new Error('Duplicate documentation page: ' + id)
            }

            pages.push({
                group,
                id,
                title,
                description,
                code: code.trim() + '\n'
            })
        }

        page(
            'Introduction',
            'hello',
            'Premier programme',
            `Flow utilise une instruction par ligne. Les arguments sont séparés par des espaces.

Le module main constitue le point d'entrée du programme.

Modifie le texte puis appuie sur Run pour compiler et exécuter ton programme.`,
            `# main

(Display a message)
print ''Hello World''`
        )

        page(
            'Introduction',
            'syntax',
            'Syntaxe générale',
            `Une instruction commence par son nom, suivi de ses arguments.

Les instructions produisant un résultat utilisent généralement le premier argument comme destination.

L'indentation est facultative. Les blocs sont fermés par end.`,
            `# main

(Create two variables)
set a 10
set b 5

(Store the result in total)
add total a b

(Display the result)
print total`
        )

        page(
            'Introduction',
            'comments',
            'Commentaires',
            `Les commentaires commencent par une parenthèse ouvrante et se terminent par une parenthèse fermante.

Ils peuvent occuper plusieurs lignes. Les commentaires imbriqués ne doivent pas être utilisés.`,
            `# main

(This is a comment)

(
This comment
uses multiple lines
)

set health 100

(Display current health)
print health`
        )

        page(
            'Introduction',
            'modules',
            'Modules et classes',
            `Le caractère # introduit une classe.

Le moteur reçoit l'intégralité du programme sous la forme d'un bloc de texte.

Les classes peuvent être déclarées après leur utilisation. Le module main est exécuté au démarrage.`,
            `# main

(Create an instance before its declaration)
new player Character

print player.name
print player.health

# Character

set name ''John''
set health 100`
        )

        page(
            'Données',
            'set',
            'Affectation · set',
            `Syntaxe

set destination valeur

Crée une variable ou remplace sa valeur. Une variable peut recevoir une constante, une autre variable ou une propriété accessible.`,
            `# main

(Initial value)
set health 100

(Copy the current value)
set previous health

(Change the original value)
set health 75

print previous
print health`
        )

        page(
            'Données',
            'numbers',
            'Nombres',
            `Flow accepte les nombres entiers, décimaux, négatifs et la notation scientifique.

Le séparateur décimal est le point. Les résultats numériques doivent rester finis.`,
            `# main

set integer 42
set decimal 3.14
set negative -8
set scientific 1.5e3

print integer
print decimal
print negative
print scientific`
        )

        page(
            'Données',
            'strings',
            'Chaînes de caractères',
            `Une chaîne est délimitée par deux apostrophes ASCII consécutives.

Une apostrophe isolée peut apparaître dans le contenu. Une chaîne tient sur une seule ligne.`,
            `# main

set name ''John''
set message ''John's sword''
set text ''Hello World''

print name
print message
print text`
        )

        page(
            'Données',
            'boolean',
            'Booléens',
            `Les valeurs true et false représentent les deux états logiques.

Les conditions if et while attendent une valeur booléenne.`,
            `# main

set alive true
set invisible false

print alive
print invisible

if alive
print ''Player is alive''
end`
        )

        page(
            'Données',
            'null',
            'Valeur null',
            `La valeur null représente une absence de valeur.

Elle peut notamment servir à initialiser une propriété avant de lui affecter une instance.`,
            `# main

set target null

print target

new target Enemy

print target

# Enemy

set health 50`
        )

        page(
            'Données',
            'print',
            'Console · print',
            `Syntaxe

print valeur

Affiche une valeur dans la console. Chaque appel ajoute un retour à la ligne.

Les vecteurs, quaternions et matrices affichent leurs composantes.`,
            `# main

print ''Current position''

get position math.vec3 10 5 2

print position
print true
print 100`
        )

        const operations = [
            ['add', 'add', 'Addition', 'Additionne les deux nombres.'],
            ['sub', 'subtract', 'Soustraction', 'Soustrait le second nombre au premier.'],
            ['mul', 'multiply', 'Multiplication', 'Multiplie les deux nombres.'],
            ['div', 'divide', 'Division', 'Divise le premier nombre par le second. Le diviseur doit être différent de zéro.'],
            ['gt', 'greaterThan', 'Supérieur', 'Retourne true si a est strictement supérieur à b.'],
            ['ge', 'greaterOrEqual', 'Supérieur ou égal', 'Retourne true si a est supérieur ou égal à b.'],
            ['lt', 'lessThan', 'Inférieur', 'Retourne true si a est strictement inférieur à b.'],
            ['le', 'lessOrEqual', 'Inférieur ou égal', 'Retourne true si a est inférieur ou égal à b.'],
            ['eq', 'equal', 'Égalité', 'Retourne true si les deux valeurs sont égales.']
        ]

        operations.forEach(([short, long, title, text], index) => {
            const group = index < 4 ? 'Arithmétique' : 'Comparaisons'

            const alias = short === long
                ? ''
                : '\n\nSynonyme\n\n' + long + ' result a b'

            const alternative = short === long
                ? ''
                : `

(Equivalent long instruction)
${long} other a b
print other`

            page(
                group,
                short,
                title + ' · ' + short,
                `${text}

Syntaxe

${short} result a b${alias}`,
                `# main

set a 6
set b 2

(Compute the result)
${short} result a b
print result${alternative}`
            )
        })

        page(
            'Contrôle',
            'if',
            'Condition · if',
            `Exécute un bloc lorsque sa condition vaut true.

La condition peut être une variable booléenne ou le résultat d'une comparaison.`,
            `# main

set health 20

lt critical health 30

if critical
print ''Low health''
end`
        )

        page(
            'Contrôle',
            'else',
            'Alternative · else',
            `Le bloc else est exécuté lorsque la condition du if vaut false.

Modifie la valeur de health pour observer les deux comportements.`,
            `# main

set health 100

le dead health 0

if dead
print ''Game over''
else
print ''Playing''
end`
        )

        page(
            'Contrôle',
            'while',
            'Boucle · while',
            `Répète un bloc tant que sa condition vaut true.

La condition est relue à chaque itération. Si elle dépend d'un calcul, il faut actualiser ce calcul dans la boucle.

Une boucle infinie finit par épuiser le budget d'exécution.`,
            `# main

set count 5

gt running count 0

while running

print count

(Decrease the counter)
sub count count 1

(Update the loop condition)
gt running count 0

end

print ''Finished''`
        )

        page(
            'Contrôle',
            'nested',
            'Blocs imbriqués',
            `Les conditions et les boucles peuvent être imbriquées.

Chaque bloc possède son propre end. La profondeur maximale dépend de la configuration de la machine virtuelle.`,
            `# main

set count 4
gt running count 0

while running

eq special count 2

if special
print ''Special value''
else
print count
end

sub count count 1
gt running count 0

end`
        )

        page(
            'Fonctions',
            'function',
            'Déclaration · function',
            `Une fonction regroupe des instructions réutilisables.

Les paramètres sont déclarés après son nom. Les fonctions sont référencées avant le démarrage du programme.`,
            `# main

greet ''Alice''
greet ''John''

function greet name

print ''Hello''
print name

end`
        )

        page(
            'Fonctions',
            'call',
            'Appel · call',
            `Une fonction peut être appelée directement ou avec l'instruction call.

Ces deux formes ignorent la valeur retournée.`,
            `# main

(Explicit call)
call display 10

(Implicit call)
display 20

function display value

print value

end`
        )

        page(
            'Fonctions',
            'get',
            'Résultat · get',
            `Syntaxe

get destination fonction arguments

Exécute une fonction et stocke sa valeur de retour dans une variable ou une propriété.`,
            `# main

get result square 8

print result

function square value

mul result value value

return result

end`
        )

        page(
            'Fonctions',
            'return',
            'Retour · return',
            `Termine immédiatement la fonction courante.

Une valeur peut être fournie à l'appelant. return sans argument permet une sortie anticipée.`,
            `# main

get result heal 90 15

print result

function heal health amount

add total health amount

gt overflow total 100

if overflow
return 100
end

return total

end`
        )

        page(
            'Fonctions',
            'parameters',
            'Paramètres et variables locales',
            `Les paramètres et les variables créées dans une fonction appartiennent à son contexte d'exécution.

Les propriétés persistantes de l'instance sont accessibles avec self.`,
            `# main

set score 10

increase 5
increase 20

print score

function increase amount

add next self.score amount

set self.score next

end`
        )

        page(
            'Objets',
            'new',
            'Instanciation · new',
            `Syntaxe

new destination Classe arguments

Crée une nouvelle instance de la classe indiquée. Chaque instance possède ses propres propriétés.`,
            `# main

new first Character
new second Character

set first.health 25

print first.health
print second.health

# Character

set health 100`
        )

        page(
            'Objets',
            'constructor',
            'Constructeur · function new',
            `La fonction new d'une classe est appelée à la création d'une instance.

Elle permet de personnaliser les valeurs initiales à partir des arguments fournis.`,
            `# main

new player Character ''John'' 100
new enemy Character ''Goblin'' 40

print player.name
print player.health

print enemy.name
print enemy.health

# Character

set name null
set health 0

function new name health

set self.name name
set self.health health

end`
        )

        page(
            'Objets',
            'self',
            'Instance courante · self',
            `self désigne l'instance qui exécute la méthode.

Les modifications apportées à ses propriétés sont conservées entre les appels.`,
            `# main

new player Character

player.damage 20
player.damage 15

print player.health

# Character

set health 100

function damage amount

sub self.health self.health amount

end`
        )

        page(
            'Objets',
            'methods',
            'Méthodes et résultats',
            `Les méthodes d'une instance sont appelées avec la notation instance.methode.

Une méthode peut recevoir des paramètres, modifier son instance et retourner une valeur.`,
            `# main

new player Character

player.damage 35

get health player.getHealth

print health

# Character

set health 100

function damage amount

sub self.health self.health amount

end

function getHealth

return self.health

end`
        )

        page(
            'Événements',
            'event',
            'Déclaration · event',
            `event déclare un gestionnaire.

Dans la version actuelle, event et function partagent la même représentation interne.

Une déclaration seule ne déclenche aucune exécution.`,
            `# main

emit welcome ''John''

event welcome name

print ''Welcome''
print name

end`
        )

        page(
            'Événements',
            'emit',
            'Émission · emit',
            `Syntaxe

emit evenement arguments

Ajoute un événement à la file d'exécution du module main.

Le programme courant continue son exécution avant le traitement de l'événement.`,
            `# main

print ''Before''

emit message 42

print ''After''

event message value

print ''Event received''
print value

end`
        )

        page(
            'Événements',
            'yield',
            'Suspension · yield',
            `Suspend l'événement courant jusqu'à une prochaine étape de l'ordonnanceur.

Les variables locales sont conservées.

yield doit être utilisé directement dans un gestionnaire exécuté depuis la file d'événements.`,
            `# main

emit task

event task

set value 42

print ''Started''

yield

print ''Resumed''
print value

end`
        )

        page(
            'Événements',
            'wait',
            'Attente · wait',
            `Syntaxe

wait secondes

Suspend le gestionnaire courant pour une durée exprimée en secondes.

Le mode Real time attend effectivement la durée demandée. Le mode Simulation avance directement l'horloge virtuelle.`,
            `# main

emit countdown

event countdown

print 3

wait 1

print 2

wait 1

print 1

wait 1

print ''Go''

end`
        )

        page(
            'Événements',
            'after',
            'Événement différé · after',
            `Syntaxe

after secondes evenement arguments

Programme une exécution unique dans le futur.

L'instruction ne suspend pas le programme qui la déclenche.`,
            `# main

after 2 message ''Hello''

print ''Timer started''

event message text

print text

end`
        )

        page(
            'Événements',
            'every',
            'Événement périodique · every',
            `Syntaxe

get identifiant every secondes evenement arguments

Programme un événement répétitif. La période doit être strictement positive.

Conserve son identifiant pour pouvoir l'annuler.`,
            `# main

set count 0

get timer every 0.5 tick

event tick

add self.count self.count 1

print self.count

ge finished self.count 5

if finished
cancel self.timer
end

end`
        )

        page(
            'Événements',
            'cancel',
            'Annulation · cancel',
            `Syntaxe

cancel identifiant

Annule un minuteur créé avec after ou every.

L'identifiant est obtenu avec get lors de la programmation du minuteur.`,
            `# main

get timer after 2 message

cancel timer

print ''Timer cancelled''

event message

print ''This should not run''

end`
        )

        page(
            'Événements',
            'shared',
            'État partagé',
            `Les événements d'un même module peuvent modifier les propriétés de leur instance principale.

L'exécution est coopérative. Deux gestionnaires ne s'exécutent pas simultanément dans la même VM.

Une suspension permet toutefois à un autre gestionnaire de modifier l'état partagé.`,
            `# main

set score 0

emit reward 10
emit reward 20
emit reward 30

event reward amount

add self.score self.score amount

print self.score

end`
        )

        page(
            'Événements',
            'chain',
            'Chaînes événementielles',
            `Un événement peut en déclencher un autre.

Le moteur limite la profondeur des chaînes pour empêcher les émissions récursives incontrôlées.`,
            `# main

set health 100

emit damage 100

event damage amount

sub self.health self.health amount

le dead self.health 0

if dead
emit death
end

end

event death

print ''Death started''

yield

print ''Death completed''

end`
        )

        const values = {
            a: 'vec3 1 2 3',
            b: 'vec3 0 1 0',
            q: 'euler 0 0 1.57',
            r: 'quat 0 0 0 1',
            m: 'translation a',
            t: 'scaling a',
            p: 'perspective 1 1.6 0.1 100',
            c: 'vec3 1 2 -5'
        }

        const math = [
            ['Scalaires', 'sin 1', 'Sinus', 'Sinus d’un angle exprimé en radians.'],
            ['Scalaires', 'cos 1', 'Cosinus', 'Cosinus d’un angle exprimé en radians.'],
            ['Scalaires', 'tan 1', 'Tangente', 'Tangente d’un angle exprimé en radians.'],
            ['Scalaires', 'sqrt 9', 'Racine carrée', 'Racine carrée d’un nombre positif ou nul.'],
            ['Scalaires', 'abs -3', 'Valeur absolue', 'Distance entre un nombre et zéro.'],
            ['Scalaires', 'floor 1.5', 'Arrondi inférieur', 'Plus grand entier inférieur ou égal à la valeur.'],
            ['Scalaires', 'ceil 1.5', 'Arrondi supérieur', 'Plus petit entier supérieur ou égal à la valeur.'],
            ['Scalaires', 'round 1.5', 'Arrondi', 'Entier le plus proche. Les demi-unités sont arrondies en s’éloignant de zéro.'],
            ['Scalaires', 'min 2 5', 'Minimum', 'Plus petite des deux valeurs.'],
            ['Scalaires', 'max 2 5', 'Maximum', 'Plus grande des deux valeurs.'],
            ['Scalaires', 'clamp 12 0 10', 'Bornage', 'Limite une valeur entre une borne minimale et une borne maximale. Arguments dans l’ordre valeur, minimum, maximum.'],
            ['Scalaires', 'pow 2 3', 'Puissance', 'Élève la première valeur à la puissance indiquée par la seconde.'],
            ['Scalaires', 'atan2 1 0', 'Angle orienté', 'Calcule un angle en radians à partir de y puis x.'],
            ['Scalaires', 'radians 90', 'Degrés vers radians', 'Convertit un angle exprimé en degrés vers les radians.'],
            ['Scalaires', 'degrees 1', 'Radians vers degrés', 'Convertit un angle exprimé en radians vers les degrés.'],
            ['Scalaires', 'pi', 'Constante π', 'Retourne la constante mathématique π.'],
            ['Scalaires', 'acos 0', 'Arc cosinus', 'Retourne un angle en radians. La valeur appartient à [-1, 1].'],
            ['Scalaires', 'asin 1', 'Arc sinus', 'Retourne un angle en radians. La valeur appartient à [-1, 1].'],
            ['Scalaires', 'atan 1', 'Arc tangente', 'Retourne un angle en radians.'],
            ['Scalaires', 'mod 7 3', 'Reste', 'Calcule le reste flottant de la division. Le diviseur doit être non nul.'],

            ['Vecteurs', 'vec2 1 2', 'Vecteur 2D', 'Construit un vecteur à partir de x et y. Sa composante z vaut zéro.'],
            ['Vecteurs', 'vec3 1 2 3', 'Vecteur 3D', 'Construit un vecteur à partir de x, y et z.'],
            ['Vecteurs', 'add a b', 'Addition vectorielle', 'Additionne les composantes correspondantes de deux vecteurs.'],
            ['Vecteurs', 'sub a b', 'Soustraction vectorielle', 'Soustrait les composantes du second vecteur au premier.'],
            ['Vecteurs', 'scale a 2', 'Multiplication scalaire', 'Multiplie chaque composante par un nombre.'],
            ['Vecteurs', 'multiply a b', 'Produit composante par composante', 'Multiplie les composantes correspondantes des deux vecteurs.'],
            ['Vecteurs', 'dot a b', 'Produit scalaire', 'Retourne un nombre. Permet notamment de mesurer l’alignement de deux directions normalisées.'],
            ['Vecteurs', 'cross a b', 'Produit vectoriel', 'Retourne un vecteur perpendiculaire aux deux vecteurs lorsque ceux-ci ne sont pas colinéaires.'],
            ['Vecteurs', 'length a', 'Longueur', 'Calcule la norme euclidienne du vecteur.'],
            ['Vecteurs', 'normalize a', 'Normalisation', 'Retourne un vecteur de longueur un. Le vecteur initial doit être non nul.'],
            ['Vecteurs', 'distance a b', 'Distance', 'Distance euclidienne entre deux points.'],
            ['Vecteurs', 'lerp a b 0.25', 'Interpolation linéaire', 'Interpole entre deux vecteurs. Un facteur de zéro représente le départ et un facteur de un représente l’arrivée.'],
            ['Vecteurs', 'component a 1', 'Lecture de composante', 'Retourne une composante du vecteur. Les indices 0, 1 et 2 correspondent à x, y et z.'],
            ['Vecteurs', 'reflect a b', 'Réflexion', 'Réfléchit une direction par rapport à une normale non nulle.'],

            ['Rotations', 'quat 0 0 0 1', 'Quaternion', 'Construit un quaternion avec les composantes x, y, z et w. Le quaternion 0 0 0 1 représente la rotation identité.'],
            ['Rotations', 'euler 0 0 1.57', 'Angles d’Euler', 'Construit un quaternion à partir des rotations x, y et z exprimées en radians.'],
            ['Rotations', 'toEuler q', 'Conversion vers Euler', 'Convertit un quaternion en un vecteur contenant trois angles en radians. Plusieurs représentations peuvent décrire une même orientation.'],
            ['Rotations', 'quatMul q r', 'Composition de rotations', 'Multiplie deux quaternions. L’ordre de multiplication influence le résultat.'],
            ['Rotations', 'quatNormalize q', 'Normalisation du quaternion', 'Ramène la norme d’un quaternion non nul à un.'],
            ['Rotations', 'quatInverse q', 'Rotation inverse', 'Calcule le quaternion inverse.'],
            ['Rotations', 'rotate q a', 'Rotation d’un vecteur', 'Applique la rotation du quaternion au vecteur fourni.'],
            ['Rotations', 'slerp q r 0.5', 'Interpolation sphérique', 'Interpole deux orientations avec un facteur généralement compris entre zéro et un.'],
            ['Rotations', 'axisAngle b 1', 'Axe et angle', 'Construit une rotation à partir d’un axe non nul et d’un angle en radians.'],
            ['Rotations', 'quatElement q 3', 'Composante de quaternion', 'Les indices 0, 1, 2 et 3 correspondent à x, y, z et w.'],

            ['Matrices', 'identity', 'Matrice identité', 'Construit une matrice 4 × 4 identité.'],
            ['Matrices', 'matrix 1 0 0 0 0 1 0 0 0 0 1 0 4 5 6 1', 'Matrice personnalisée', 'Construit une matrice à partir de seize nombres rangés par colonnes. Cet exemple représente une translation de 4, 5 et 6.'],
            ['Matrices', 'translation a', 'Translation', 'Construit une matrice de translation à partir d’un vecteur.'],
            ['Matrices', 'rotation q', 'Rotation', 'Construit une matrice de rotation à partir d’un quaternion.'],
            ['Matrices', 'scaling a', 'Échelle', 'Construit une matrice d’échelle avec les facteurs x, y et z.'],
            ['Matrices', 'trs a q a', 'Transformation TRS', 'Construit une matrice Translation × Rotation × Échelle. Les arguments sont une position, un quaternion et un vecteur d’échelle.'],
            ['Matrices', 'mul m t', 'Multiplication matricielle', 'Calcule le produit de deux matrices. Pour composer une hiérarchie, utilise parent × enfant.'],
            ['Matrices', 'transform m a', 'Transformation de point', 'Transforme un point en tenant compte de la translation.'],
            ['Matrices', 'direction m a', 'Transformation de direction', 'Transforme une direction sans appliquer la translation.'],
            ['Matrices', 'inverse m', 'Matrice inverse', 'Calcule la matrice inverse. La matrice doit être inversible.'],
            ['Matrices', 'transpose m', 'Transposition', 'Échange les lignes et les colonnes de la matrice.'],
            ['Matrices', 'element m 0 3', 'Lecture de matrice', 'Retourne un élément en indiquant sa ligne puis sa colonne. Les indices commencent à zéro.'],
            ['Matrices', 'transform2D 4 5 1 2 2', 'Transformation 2D', 'Construit une matrice avec les arguments x, y, angle en radians, échelle x et échelle y.'],

            ['Projections', 'perspective 1 1.6 0.1 100', 'Perspective', 'Construit une projection perspective. Arguments dans l’ordre champ vertical en radians, rapport largeur/hauteur, plan proche et plan éloigné.'],
            ['Projections', 'ortho -5 5 -3 3 0.1 100', 'Projection orthographique', 'Arguments dans l’ordre gauche, droite, bas, haut, plan proche et plan éloigné.'],
            ['Projections', 'lookAt c a b', 'Matrice de vue', 'Construit une vue à partir de la position de la caméra, de la cible et de la direction verticale.'],
            ['Projections', 'project p c', 'Projection d’un point', 'Applique la matrice puis effectue la division homogène. Le résultat est exprimé en coordonnées normalisées.']
        ]

        for (const [group, expression, title, description] of math) {
            const [name, ...args] = expression.split(' ')
            const definitions = []
            const used = new Set()

            function define(argument) {
                if (!Object.hasOwn(values, argument)) return
                if (used.has(argument)) return

                used.add(argument)

                const expression = values[argument]

                for (const dependency of expression.split(' ').slice(1)) {
                    define(dependency)
                }

                definitions.push(
                    'get ' + argument + ' math.' + expression
                )
            }

            args.forEach(define)

            const initialization = definitions.length
                ? '(Prepare input values)\n' + definitions.join('\n') + '\n\n'
                : ''

            page(
                group,
                'math-' + name,
                title + ' · math.' + name,
                description + '\n\nExemple d’appel\n\nget result math.' + expression,
                `# main

${initialization}(Compute the result)
get result math.${expression}

(Display the result)
print result`
            )
        }

        page(
            'Exemples pratiques',
            'hierarchy',
            'Hiérarchie de transformations',
            `Une transformation enfant est exprimée dans le repère de son parent.

La multiplication de la matrice du parent par celle de l'enfant permet de calculer sa transformation mondiale.

Dans cet exemple, le parent est positionné en x = 10 avec une échelle de 2. Son enfant est placé localement en x = 3. Sa position mondiale vaut donc 16.`,
            `# main

(Create the parent transform)
get parent math.transform2D 10 0 0 2 2

(Create the local child transform)
get child math.transform2D 3 0 0 1 1

(Compute the world transform)
get world math.mul parent child

get origin math.vec2 0 0

get point math.transform world origin

print point`
        )

        page(
            'Exemples pratiques',
            'movement',
            'Déplacement indépendant du framerate',
            `Un déplacement peut être calculé à partir d'une vitesse, d'une direction et du temps écoulé depuis la dernière mise à jour.

Ici, delta représente une durée en secondes normalement fournie par le moteur de jeu.`,
            `# main

get position math.vec3 0 0 0
get direction math.vec3 1 0 0

set speed 5
set delta 0.016

(Compute distance for one frame)
mul distance speed delta

(Compute displacement)
get movement math.scale direction distance

(Update position)
get position math.add position movement

print position`
        )

        page(
            'Exemples pratiques',
            'rotation',
            'Rotation de 90 degrés',
            `Convertit un angle en radians, construit une rotation autour de l'axe vertical puis applique cette rotation à une direction.

Les petites erreurs proches de zéro proviennent de la précision des nombres flottants.`,
            `# main

get axis math.vec3 0 1 0
get direction math.vec3 1 0 0

get angle math.radians 90

get rotation math.axisAngle axis angle

get result math.rotate rotation direction

print result`
        )

        page(
            'Exemples pratiques',
            'character',
            'Personnage et combat',
            `Cet exemple associe une classe, un constructeur, des méthodes, des propriétés, des conditions et un événement différé.`,
            `# main

new player Character ''John'' 100

emit attack 30
after 1 attack 80

event attack amount

self.player.damage amount

end

# Character

set name null
set health 0
set alive true

function new name health

set self.name name
set self.health health

end

function damage amount

if self.alive

sub self.health self.health amount

le dead self.health 0

if dead

set self.health 0
set self.alive false

print ''Game over''

else

print self.health

end

end

end`.replace(
                'self.player.damage amount',
                'set target self.player\ntarget.damage amount'
            )
        )

        page(
            'Intégration',
            'host',
            'API externes',
            `Une application intégrant Flow peut enregistrer des fonctions externes avant la compilation.

La syntaxe d'un appel externe est identique à celle d'un appel qualifié.

Exemple dans une application disposant de cette API

get model engine.createModel ''character''

engine.move model 1 0 0

Le playground standard ne possède aucune API propre à un moteur de jeu.

L'exemple exécutable simule un calcul externe avec une fonction Flow.`,
            `# main

get result calculateDamage 40 0.25

print result

function calculateDamage amount resistance

sub factor 1 resistance

mul result amount factor

return result

end`
        )

        page(
            'Intégration',
            'lifecycle',
            'Cycle de vie de la VM',
            `L'application hôte contrôle le cycle de vie du programme.

build compile le texte source.
bytes exporte le bytecode.
load charge du bytecode.
start démarre le programme.
call appelle une fonction de main.
pump avance l'ordonnanceur.
next indique le délai avant la prochaine reprise.
pending indique le nombre de tâches en attente.
close libère la VM.

Une application peut ainsi envoyer des événements de physique, de clavier ou de scène.

L'exemple simule trois mises à jour successives.`,
            `# main

set position 0
set speed 5

update 0.016
update 0.016
update 0.016

print position

function update delta

mul distance self.speed delta

add self.position self.position distance

end`
        )

        page(
            'Référence',
            'limits',
            'Limites et sécurité',
            `La machine virtuelle applique plusieurs budgets configurables par l'application hôte.

Les valeurs suivantes correspondent à la configuration JavaScript par défaut du playground.

Mémoire de VM : 2 Mio
Source : 65 536 octets
Bytecode : 131 072 octets
Instructions compilées : 2 048
Classes : 64
Instances : 128
Profondeur d'appel : 32
Profondeur de blocs : 32
Budget d'instructions : 100 000
Sortie par exécution : 8 192 octets

Le moteur possède également des limites structurelles, notamment 16 arguments par appel.

Un vecteur, un quaternion ou une matrice représente un seul argument.

Les limites du playground peuvent différer de celles d'une application intégrant Flow.`,
            `# main

(Create a bounded loop)
set count 0

lt running count 10

while running

add count count 1

lt running count 10

end

print count`
        )

        page(
            'Référence',
            'errors',
            'Erreurs courantes',
            `Les erreurs de compilation ou d'exécution apparaissent dans la console.

Les causes fréquentes sont les variables inconnues, les arguments incorrects, les blocs non fermés, les divisions par zéro et les dépassements de budget.

Pour observer une erreur, remplace la valeur de divisor par zéro.`,
            `# main

set value 100
set divisor 5

div result value divisor

print result`
        )

        function installGuide(entries) {
            const drafts = new Map()
            const original = source.value

            const panel = document.createElement('aside')

            panel.id = 'flow-guide'

            panel.innerHTML = `
        <details open>
          <summary>Documentation</summary>

          <div class="guide-content">
            <input id="guide-search"
              type="search"
              placeholder="Rechercher une instruction…"
              aria-label="Rechercher">

            <select id="guide-select"
              aria-label="Choisir un exemple"></select>

            <div class="guide-navigation">
              <button id="guide-prev">Précédent</button>
              <button id="guide-next">Suivant</button>
            </div>

            <div id="guide-count"></div>

            <h2 id="guide-title"></h2>

            <div id="guide-description"></div>

            <h3>Résultat attendu</h3>

            <pre id="guide-expected"></pre>

            <button id="guide-reset">
              Réinitialiser le code
            </button>
          </div>
        </details>
      `

            document.querySelector('main').before(panel)

            document.documentElement.lang = 'fr'
            document.title = 'Flow — Documentation interactive'

            const find = id => panel.querySelector('#guide-' + id)

            const search = find('search')
            const select = find('select')
            const previous = find('prev')
            const next = find('next')
            const reset = find('reset')
            const title = find('title')
            const description = find('description')
            const expected = find('expected')
            const count = find('count')

            const playground = {
                group: 'Playground',
                id: 'playground',
                title: 'Éditeur libre',
                description: 'Utilise cet espace pour expérimenter librement avec Flow.',
                code: original,
                expected: 'Libre'
            }

            const all = [playground, ...entries]

            let current = null
            let filtered = all

            function normalize(value) {
                return value
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .toLowerCase()
            }

            function renderList() {
                const query = normalize(search.value.trim())

                filtered = all.filter(item => {
                    const content = [
                        item.group,
                        item.title,
                        item.description,
                        item.code
                    ].join(' ')

                    return normalize(content).includes(query)
                })

                select.replaceChildren()

                const groups = new Map()

                for (const item of filtered) {
                    if (!groups.has(item.group)) {
                        const group = document.createElement('optgroup')

                        group.label = item.group

                        groups.set(item.group, group)
                        select.append(group)
                    }

                    const option = document.createElement('option')

                    option.value = item.id
                    option.textContent = item.title

                    groups.get(item.group).append(option)
                }

                select.disabled = filtered.length === 0

                if (current) {
                    select.value = current.id
                }

                updateNavigation()
            }

            function updateNavigation() {
                const index = filtered.indexOf(current)

                previous.disabled = index <= 0
                next.disabled = index + 1 >= filtered.length

                count.textContent = filtered.length === 0
                    ? 'Aucun résultat'
                    : index < 0
                        ? filtered.length + ' résultats'
                        : (index + 1) + ' / ' + filtered.length
            }

            function openPage(id, updateHash = true) {
                const item = all.find(entry => entry.id === id)

                if (!item) return

                if (current) {
                    drafts.set(current.id, source.value)
                }

                finish()

                current = item

                title.textContent = item.title
                description.textContent = item.description
                expected.textContent = item.expected

                source.value = drafts.get(item.id) ?? item.code

                source.scrollTop = 0
                source.scrollLeft = 0

                output.textContent = ''
                output.classList.remove('error')

                status.textContent = 'Ready'

                select.value = item.id

                colorize()
                updateNavigation()

                if (updateHash && location.hash !== '#' + item.id) {
                    history.pushState(null, '', '#' + item.id)
                }
            }

            search.addEventListener('input', renderList)

            search.addEventListener('keydown', event => {
                if (event.key === 'Enter' && filtered.length) {
                    openPage(filtered[0].id)
                }
            })

            select.addEventListener('change', () => {
                openPage(select.value)
            })

            previous.addEventListener('click', () => {
                const index = filtered.indexOf(current)

                if (index > 0) {
                    openPage(filtered[index - 1].id)
                }
            })

            next.addEventListener('click', () => {
                const index = filtered.indexOf(current)

                if (index + 1 < filtered.length) {
                    openPage(filtered[index + 1].id)
                }
            })

            reset.addEventListener('click', () => {
                if (!current) return

                finish()

                drafts.delete(current.id)

                source.value = current.code

                source.scrollTop = 0
                source.scrollLeft = 0

                output.textContent = ''
                output.classList.remove('error')

                status.textContent = 'Ready'

                colorize()
            })

            window.addEventListener('hashchange', () => {
                search.value = ''
                renderList()

                const id = location.hash.slice(1)

                openPage(
                    all.some(item => item.id === id) ? id : 'hello',
                    false
                )
            })

            renderList()

            const requested = location.hash.slice(1)

            openPage(
                all.some(item => item.id === requested)
                    ? requested
                    : 'hello',
                false
            )
        }

        const css = `
      body {
        display: grid;
        grid-template-columns: minmax(290px, 360px) minmax(0, 1fr);
        grid-template-rows: auto minmax(0, 1fr);
      }

      header {
        grid-column: 1 / -1;
      }

      main {
        min-width: 0;
        min-height: 0;
        flex-direction: column;
      }

      .console {
        width: 100%;
        height: 27%;
        min-height: 100px;
        max-height: none;
        border-left: 0;
        border-top: 1px solid var(--border);
      }

      #flow-guide {
        min-width: 0;
        min-height: 0;
        overflow: auto;
        background: var(--surface);
        border-right: 1px solid var(--border);
        font-size: 14px;
      }

      #flow-guide summary {
        padding: 18px;
        cursor: pointer;
        color: var(--accent);
        font-weight: 650;
        user-select: none;
      }

      .guide-content {
        padding: 0 18px 24px;
      }

      #flow-guide input,
      #flow-guide select {
        width: 100%;
        min-width: 0;
        padding: 11px;
        margin-bottom: 10px;
        border: 1px solid var(--border);
        border-radius: 7px;
        color: var(--text);
        background: var(--background);
        font: inherit;
        font-size: 16px;
      }

      #flow-guide button {
        font-size: 13px;
        padding: 10px 12px;
        color: var(--text);
        background: var(--background);
        border: 1px solid var(--border);
        font-weight: 500;
      }

      #flow-guide button:hover {
        border-color: var(--accent);
      }

      #flow-guide button:disabled {
        opacity: .4;
        cursor: default;
      }

      #flow-guide button:focus-visible,
      #flow-guide select:focus-visible,
      #flow-guide input:focus-visible {
        outline: 2px solid var(--accent);
        outline-offset: 2px;
      }

      .guide-navigation {
        display: flex;
        gap: 8px;
      }

      .guide-navigation button {
        flex: 1;
      }

      #guide-count {
        margin-top: 16px;
        font-size: 12px;
        color: var(--muted);
      }

      #guide-title {
        margin: 12px 0;
        font-size: 20px;
        line-height: 1.35;
        overflow-wrap: anywhere;
      }

      #guide-description {
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        line-height: 1.65;
        color: var(--text);
      }

      #flow-guide h3 {
        margin-top: 24px;
        font-size: 13px;
        color: var(--muted);
        font-weight: 500;
      }

      #guide-expected {
        padding: 14px;
        border-radius: 7px;
        background: var(--background);
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        font: 13px/1.6 ui-monospace, monospace;
        color: var(--accent);
      }

      #guide-reset {
        width: 100%;
        margin-top: 8px;
      }

      @media (max-width: 760px) {
        body {
          grid-template-columns: minmax(0, 1fr);
          grid-template-rows: auto auto minmax(0, 1fr);
        }

        header {
          padding: 10px 12px;
        }

        header h1 {
          font-size: 20px;
        }

        #flow-guide {
          max-height: 36dvh;
          border-right: 0;
          border-bottom: 1px solid var(--border);
        }

        #flow-guide summary {
          position: sticky;
          top: 0;
          background: var(--surface);
          padding: 13px 16px;
          z-index: 1;
        }

        .guide-content {
          padding: 0 14px 18px;
        }

        .console {
          height: 25%;
          min-height: 85px;
        }
      }
    `

        async function build() {
            const mathSource = fs.readFileSync(
                'src/flow_math.inc',
                'utf8'
            )

            const table = mathSource.match(
                /static const MathEntry mathTable\[\]\s*=\s*\{([\s\S]*?)\};/
            )

            if (!table) {
                throw new Error('Cannot locate mathTable')
            }

            const nativeNames = Array.from(
                table[1].matchAll(/\{\s*"([^"]+)"\s*,\s*"[^"]*"\s*\}/g),
                match => match[1]
            )

            const documentedNames = math.map(
                entry => entry[1].split(' ')[0]
            )

            const missing = nativeNames.filter(
                name => !documentedNames.includes(name)
            )

            const unknown = documentedNames.filter(
                name => !nativeNames.includes(name)
            )

            if (
                !nativeNames.length ||
                missing.length ||
                unknown.length ||
                new Set(documentedNames).size !== documentedNames.length
            ) {
                throw new Error(
                    'Math documentation mismatch\n' +
                    'Missing: ' + missing.join(', ') + '\n' +
                    'Unknown: ' + unknown.join(', ')
                )
            }

            console.log(
                'Math coverage: ' +
                documentedNames.length +
                '/' +
                nativeNames.length
            )

            require('../docs/flow-host.js')

            const createFlow = require('../docs/flow.js')
            const module = await createFlow()

            for (const item of pages) {
                const vm = FlowHost(module)

                try {
                    vm.build(item.code)

                    let result = vm.start()
                    let turns = 0

                    while (vm.next() >= 0) {
                        if (++turns > 256) {
                            throw new Error('Simulation limit exceeded')
                        }

                        result += vm.pump(vm.next())

                        if (result.length > 65536) {
                            throw new Error('Output limit exceeded')
                        }
                    }

                    item.expected = result.trimEnd() || 'Done'

                    console.log('PASS ' + item.id)
                } catch (error) {
                    throw new Error(
                        'Documentation example failed: ' +
                        item.id +
                        '\n' +
                        error.message +
                        '\n\n' +
                        item.code
                    )
                } finally {
                    vm.close()
                }
            }

            const filename = 'docs/index.html'

            let html = fs.readFileSync(filename, 'utf8')

            const start = '<!-- FLOW GUIDE START -->'
            const end = '<!-- FLOW GUIDE END -->'

            const first = html.indexOf(start)
            const last = html.indexOf(end)

            if ((first >= 0) !== (last >= 0) || last < first) {
                throw new Error('Invalid documentation markers')
            }

            if (first >= 0) {
                html = html.slice(0, first) + html.slice(last + end.length)
            }

            if (!html.includes('</body>')) {
                throw new Error('Missing HTML body')
            }

            if (!html.includes('function colorize(')) {
                throw new Error('Unsupported playground version')
            }

            const data = JSON.stringify(pages, null, 2)
                .replaceAll('<', '\\u003c')

            const injection = [
                start,
                '<style>',
                css,
                '</style>',
                '<script>',
                '(' + installGuide.toString() + ')(' + data + ')',
                '</script>',
                end
            ].join('\n')

            html = html.replace(
                /\s*<\/body>/,
                () => '\n' + injection + '\n    </body>'
            )

            const temporary = filename + '.tmp'

            fs.writeFileSync(temporary, html)
            fs.renameSync(temporary, filename)

            console.log('')
            console.log('Documentation generated successfully')
            console.log('Examples: ' + pages.length)
            console.log('Math functions: ' + math.length)
            console.log('Output: ' + filename)
        }

        build().catch(error => {
            console.error(error)
            process.exitCode = 1
        })
    })()
