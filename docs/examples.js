const lessons = [
  {
    "group": "Introduction",
    "id": "hello",
    "title": "Premier programme",
    "description": "Flow utilise une instruction par ligne. Les arguments sont séparés par des espaces.\n\nLe module main constitue le point d'entrée du programme.\n\nModifie le texte puis appuie sur Run pour compiler et exécuter ton programme.",
    "code": "# main\n\n(Display a message)\nprint ''Hello World''\n",
    "expected": "Hello World"
  },
  {
    "group": "Introduction",
    "id": "syntax",
    "title": "Syntaxe générale",
    "description": "Une instruction commence par son nom, suivi de ses arguments.\n\nLes instructions produisant un résultat utilisent généralement le premier argument comme destination.\n\nL'indentation est facultative. Les blocs sont fermés par end.",
    "code": "# main\n\n(Create two variables)\nset a 10\nset b 5\n\n(Store the result in total)\nadd total a b\n\n(Display the result)\nprint total\n",
    "expected": "15"
  },
  {
    "group": "Introduction",
    "id": "comments",
    "title": "Commentaires",
    "description": "Les commentaires commencent par une parenthèse ouvrante et se terminent par une parenthèse fermante.\n\nIls peuvent occuper plusieurs lignes. Les commentaires imbriqués ne doivent pas être utilisés.",
    "code": "# main\n\n(This is a comment)\n\n(\nThis comment\nuses multiple lines\n)\n\nset health 100\n\n(Display current health)\nprint health\n",
    "expected": "100"
  },
  {
    "group": "Introduction",
    "id": "modules",
    "title": "Modules et classes",
    "description": "Le caractère # introduit une classe.\n\nLe moteur reçoit l'intégralité du programme sous la forme d'un bloc de texte.\n\nLes classes peuvent être déclarées après leur utilisation. Le module main est exécuté au démarrage.",
    "code": "# main\n\n(Create an instance before its declaration)\nnew player Character\n\nprint player.name\nprint player.health\n\n# Character\n\nset name ''John''\nset health 100\n",
    "expected": "John\n100"
  },
  {
    "group": "Données",
    "id": "set",
    "title": "Affectation · set",
    "description": "Syntaxe\n\nset destination valeur\n\nCrée une variable ou remplace sa valeur. Une variable peut recevoir une constante, une autre variable ou une propriété accessible.",
    "code": "# main\n\n(Initial value)\nset health 100\n\n(Copy the current value)\nset previous health\n\n(Change the original value)\nset health 75\n\nprint previous\nprint health\n",
    "expected": "100\n75"
  },
  {
    "group": "Données",
    "id": "numbers",
    "title": "Nombres",
    "description": "Flow accepte les nombres entiers, décimaux, négatifs et la notation scientifique.\n\nLe séparateur décimal est le point. Les résultats numériques doivent rester finis.",
    "code": "# main\n\nset integer 42\nset decimal 3.14\nset negative -8\nset scientific 1.5e3\n\nprint integer\nprint decimal\nprint negative\nprint scientific\n",
    "expected": "42\n3.14\n-8\n1500"
  },
  {
    "group": "Données",
    "id": "strings",
    "title": "Chaînes de caractères",
    "description": "Une chaîne est délimitée par deux apostrophes ASCII consécutives.\n\nUne apostrophe isolée peut apparaître dans le contenu. Une chaîne peut occuper plusieurs lignes. Les retours physiques sont ignorés et les espaces sont conservés.\n\nUtilise \\n pour insérer un véritable saut de ligne et \\\\n pour afficher littéralement \\n.",
    "code": "# main\n\nset name ''John''\nset message ''John's sword''\nset text ''Hello\n World\\nFlow''\n\nprint name\nprint message\nprint text\n",
    "expected": "John\nJohn's sword\nHello World\nFlow"
  },
  {
    "group": "Données",
    "id": "format",
    "title": "format",
    "description": "Remplace chaque @@ par une valeur dans l'ordre des arguments.\n\nLe modèle peut être une chaîne de caractères ou une variable.\n\nformat result template values\n\nDeux marqueurs consécutifs permettent de concaténer directement deux valeurs.\n\nformat result ''@@@@'' a b\n\nLes marqueurs sans argument restent visibles. Les arguments supplémentaires sont ignorés.\n\nLes nombres, booléens, vecteurs, quaternions et matrices sont automatiquement convertis en texte.\n\nUne instruction accepte jusqu'à 16 valeurs de remplacement.",
    "code": "# main\n\n(Replace placeholders)\nformat result ''Bonjour @@, tu as @@ ans'' ''Quentin'' 30\nprint result\n\n(Concatenate values)\nformat full ''@@@@'' ''Flow'' ''Script''\n\nprint full\n\n(Keep unmatched placeholders)\nformat text ''@@ / @@'' 10\n\nprint text\n\n(Ignore additional values)\nformat text ''@@'' 42 100\n\nprint text\n\n(Format a vector)\nget position math.vec3 10 20 30\n\nformat message ''Position: @@'' position\n\nprint message\n",
    "expected": "Bonjour Quentin, tu as 30 ans\nFlowScript\n10 / @@\n42\nPosition: 10 20 30"
  },
  {
    "group": "Données",
    "id": "boolean",
    "title": "Booléens",
    "description": "Les valeurs true et false représentent les deux états logiques.\n\nLes conditions if et while attendent une valeur booléenne.",
    "code": "# main\n\nset alive true\nset invisible false\n\nprint alive\nprint invisible\n\nif alive\nprint ''Player is alive''\nend\n",
    "expected": "true\nfalse\nPlayer is alive"
  },
  {
    "group": "Données",
    "id": "null",
    "title": "Valeur null",
    "description": "La valeur null représente une absence de valeur.\n\nElle peut notamment servir à initialiser une propriété avant de lui affecter une instance.",
    "code": "# main\n\nset target null\n\nprint target\n\nnew target Enemy\n\nprint target\n\n# Enemy\n\nset health 50\n",
    "expected": "null\ninstance"
  },
  {
    "group": "Données",
    "id": "print",
    "title": "Console · print",
    "description": "Syntaxe\n\nprint valeur\n\nAffiche une valeur dans la console. Chaque appel ajoute un retour à la ligne.\n\nLes vecteurs, quaternions et matrices affichent leurs composantes.",
    "code": "# main\n\nprint ''Current position''\n\nget position math.vec3 10 5 2\n\nprint position\nprint true\nprint 100\n",
    "expected": "Current position\n10 5 2\ntrue\n100"
  },
  {
    "group": "Arithmétique",
    "id": "add",
    "title": "Addition · add",
    "description": "Additionne les deux nombres.\n\nSyntaxe\n\nadd result a b",
    "code": "# main\n\nset a 6\nset b 2\n\n(Compute the result)\nadd result a b\nprint result\n",
    "expected": "8"
  },
  {
    "group": "Arithmétique",
    "id": "sub",
    "title": "Soustraction · sub",
    "description": "Soustrait le second nombre au premier.\n\nSyntaxe\n\nsub result a b\n\nSynonyme\n\nsubtract result a b",
    "code": "# main\n\nset a 6\nset b 2\n\n(Compute the result)\nsub result a b\nprint result\n\n(Equivalent long instruction)\nsubtract other a b\nprint other\n",
    "expected": "4\n4"
  },
  {
    "group": "Arithmétique",
    "id": "mul",
    "title": "Multiplication · mul",
    "description": "Multiplie les deux nombres.\n\nSyntaxe\n\nmul result a b\n\nSynonyme\n\nmultiply result a b",
    "code": "# main\n\nset a 6\nset b 2\n\n(Compute the result)\nmul result a b\nprint result\n\n(Equivalent long instruction)\nmultiply other a b\nprint other\n",
    "expected": "12\n12"
  },
  {
    "group": "Arithmétique",
    "id": "div",
    "title": "Division · div",
    "description": "Divise le premier nombre par le second. Le diviseur doit être différent de zéro.\n\nSyntaxe\n\ndiv result a b\n\nSynonyme\n\ndivide result a b",
    "code": "# main\n\nset a 6\nset b 2\n\n(Compute the result)\ndiv result a b\nprint result\n\n(Equivalent long instruction)\ndivide other a b\nprint other\n",
    "expected": "3\n3"
  },
  {
    "group": "Comparaisons",
    "id": "gt",
    "title": "Supérieur · gt",
    "description": "Retourne true si a est strictement supérieur à b.\n\nSyntaxe\n\ngt result a b\n\nSynonyme\n\ngreaterThan result a b",
    "code": "# main\n\nset a 6\nset b 2\n\n(Compute the result)\ngt result a b\nprint result\n\n(Equivalent long instruction)\ngreaterThan other a b\nprint other\n",
    "expected": "true\ntrue"
  },
  {
    "group": "Comparaisons",
    "id": "ge",
    "title": "Supérieur ou égal · ge",
    "description": "Retourne true si a est supérieur ou égal à b.\n\nSyntaxe\n\nge result a b\n\nSynonyme\n\ngreaterOrEqual result a b",
    "code": "# main\n\nset a 6\nset b 2\n\n(Compute the result)\nge result a b\nprint result\n\n(Equivalent long instruction)\ngreaterOrEqual other a b\nprint other\n",
    "expected": "true\ntrue"
  },
  {
    "group": "Comparaisons",
    "id": "lt",
    "title": "Inférieur · lt",
    "description": "Retourne true si a est strictement inférieur à b.\n\nSyntaxe\n\nlt result a b\n\nSynonyme\n\nlessThan result a b",
    "code": "# main\n\nset a 6\nset b 2\n\n(Compute the result)\nlt result a b\nprint result\n\n(Equivalent long instruction)\nlessThan other a b\nprint other\n",
    "expected": "false\nfalse"
  },
  {
    "group": "Comparaisons",
    "id": "le",
    "title": "Inférieur ou égal · le",
    "description": "Retourne true si a est inférieur ou égal à b.\n\nSyntaxe\n\nle result a b\n\nSynonyme\n\nlessOrEqual result a b",
    "code": "# main\n\nset a 6\nset b 2\n\n(Compute the result)\nle result a b\nprint result\n\n(Equivalent long instruction)\nlessOrEqual other a b\nprint other\n",
    "expected": "false\nfalse"
  },
  {
    "group": "Comparaisons",
    "id": "eq",
    "title": "Égalité · eq",
    "description": "Retourne true si les deux valeurs sont égales.\n\nSyntaxe\n\neq result a b\n\nSynonyme\n\nequal result a b",
    "code": "# main\n\nset a 6\nset b 2\n\n(Compute the result)\neq result a b\nprint result\n\n(Equivalent long instruction)\nequal other a b\nprint other\n",
    "expected": "false\nfalse"
  },
  {
    "group": "Contrôle",
    "id": "if",
    "title": "Condition · if",
    "description": "Exécute un bloc lorsque sa condition vaut true.\n\nLa condition peut être une variable booléenne ou le résultat d'une comparaison.",
    "code": "# main\n\nset health 20\n\nlt critical health 30\n\nif critical\nprint ''Low health''\nend\n",
    "expected": "Low health"
  },
  {
    "group": "Contrôle",
    "id": "else",
    "title": "Alternative · else",
    "description": "Le bloc else est exécuté lorsque la condition du if vaut false.\n\nModifie la valeur de health pour observer les deux comportements.",
    "code": "# main\n\nset health 100\n\nle dead health 0\n\nif dead\nprint ''Game over''\nelse\nprint ''Playing''\nend\n",
    "expected": "Playing"
  },
  {
    "group": "Contrôle",
    "id": "while",
    "title": "Boucle · while",
    "description": "Répète un bloc tant que sa condition vaut true.\n\nLa condition est relue à chaque itération. Si elle dépend d'un calcul, il faut actualiser ce calcul dans la boucle.\n\nUne boucle infinie finit par épuiser le budget d'exécution.",
    "code": "# main\n\nset count 5\n\ngt running count 0\n\nwhile running\n\nprint count\n\n(Decrease the counter)\nsub count count 1\n\n(Update the loop condition)\ngt running count 0\n\nend\n\nprint ''Finished''\n",
    "expected": "5\n4\n3\n2\n1\nFinished"
  },
  {
    "group": "Contrôle",
    "id": "nested",
    "title": "Blocs imbriqués",
    "description": "Les conditions et les boucles peuvent être imbriquées.\n\nChaque bloc possède son propre end. La profondeur maximale dépend de la configuration de la machine virtuelle.",
    "code": "# main\n\nset count 4\ngt running count 0\n\nwhile running\n\neq special count 2\n\nif special\nprint ''Special value''\nelse\nprint count\nend\n\nsub count count 1\ngt running count 0\n\nend\n",
    "expected": "4\n3\nSpecial value\n1"
  },
  {
    "group": "Fonctions",
    "id": "function",
    "title": "Déclaration · function",
    "description": "Une fonction regroupe des instructions réutilisables.\n\nLes paramètres sont déclarés après son nom. Les fonctions sont référencées avant le démarrage du programme.",
    "code": "# main\n\ngreet ''Alice''\ngreet ''John''\n\nfunction greet name\n\nprint ''Hello''\nprint name\n\nend\n",
    "expected": "Hello\nAlice\nHello\nJohn"
  },
  {
    "group": "Fonctions",
    "id": "call",
    "title": "Appel · call",
    "description": "Une fonction peut être appelée directement ou avec l'instruction call.\n\nCes deux formes ignorent la valeur retournée.",
    "code": "# main\n\n(Explicit call)\ncall display 10\n\n(Implicit call)\ndisplay 20\n\nfunction display value\n\nprint value\n\nend\n",
    "expected": "10\n20"
  },
  {
    "group": "Fonctions",
    "id": "get",
    "title": "Résultat · get",
    "description": "Syntaxe\n\nget destination fonction arguments\n\nExécute une fonction et stocke sa valeur de retour dans une variable ou une propriété.",
    "code": "# main\n\nget result square 8\n\nprint result\n\nfunction square value\n\nmul result value value\n\nreturn result\n\nend\n",
    "expected": "64"
  },
  {
    "group": "Fonctions",
    "id": "return",
    "title": "Retour · return",
    "description": "Termine immédiatement la fonction courante.\n\nUne valeur peut être fournie à l'appelant. return sans argument permet une sortie anticipée.",
    "code": "# main\n\nget result heal 90 15\n\nprint result\n\nfunction heal health amount\n\nadd total health amount\n\ngt overflow total 100\n\nif overflow\nreturn 100\nend\n\nreturn total\n\nend\n",
    "expected": "100"
  },
  {
    "group": "Fonctions",
    "id": "parameters",
    "title": "Paramètres et variables locales",
    "description": "Les paramètres et les variables créées dans une fonction appartiennent à son contexte d'exécution.\n\nLes propriétés persistantes de l'instance sont accessibles avec self.",
    "code": "# main\n\nset score 10\n\nincrease 5\nincrease 20\n\nprint score\n\nfunction increase amount\n\nadd next self.score amount\n\nset self.score next\n\nend\n",
    "expected": "35"
  },
  {
    "group": "Objets",
    "id": "new",
    "title": "Instanciation · new",
    "description": "Syntaxe\n\nnew destination Classe arguments\n\nCrée une nouvelle instance de la classe indiquée. Chaque instance possède ses propres propriétés.",
    "code": "# main\n\nnew first Character\nnew second Character\n\nset first.health 25\n\nprint first.health\nprint second.health\n\n# Character\n\nset health 100\n",
    "expected": "25\n100"
  },
  {
    "group": "Objets",
    "id": "constructor",
    "title": "Constructeur · function new",
    "description": "La fonction new d'une classe est appelée à la création d'une instance.\n\nElle permet de personnaliser les valeurs initiales à partir des arguments fournis.",
    "code": "# main\n\nnew player Character ''John'' 100\nnew enemy Character ''Goblin'' 40\n\nprint player.name\nprint player.health\n\nprint enemy.name\nprint enemy.health\n\n# Character\n\nset name null\nset health 0\n\nfunction new name health\n\nset self.name name\nset self.health health\n\nend\n",
    "expected": "John\n100\nGoblin\n40"
  },
  {
    "group": "Objets",
    "id": "self",
    "title": "Instance courante · self",
    "description": "self désigne l'instance qui exécute la méthode.\n\nLes modifications apportées à ses propriétés sont conservées entre les appels.",
    "code": "# main\n\nnew player Character\n\nplayer.damage 20\nplayer.damage 15\n\nprint player.health\n\n# Character\n\nset health 100\n\nfunction damage amount\n\nsub self.health self.health amount\n\nend\n",
    "expected": "65"
  },
  {
    "group": "Objets",
    "id": "methods",
    "title": "Méthodes et résultats",
    "description": "Les méthodes d'une instance sont appelées avec la notation instance.methode.\n\nUne méthode peut recevoir des paramètres, modifier son instance et retourner une valeur.",
    "code": "# main\n\nnew player Character\n\nplayer.damage 35\n\nget health player.getHealth\n\nprint health\n\n# Character\n\nset health 100\n\nfunction damage amount\n\nsub self.health self.health amount\n\nend\n\nfunction getHealth\n\nreturn self.health\n\nend\n",
    "expected": "65"
  },
  {
    "group": "Événements",
    "id": "event",
    "title": "Déclaration · event",
    "description": "event déclare un gestionnaire.\n\nDans la version actuelle, event et function partagent la même représentation interne.\n\nUne déclaration seule ne déclenche aucune exécution.",
    "code": "# main\n\nemit welcome ''John''\n\nevent welcome name\n\nprint ''Welcome''\nprint name\n\nend\n",
    "expected": "Welcome\nJohn"
  },
  {
    "group": "Événements",
    "id": "emit",
    "title": "Émission · emit",
    "description": "Syntaxe\n\nemit evenement arguments\n\nAjoute un événement à la file d'exécution du module main.\n\nLe programme courant continue son exécution avant le traitement de l'événement.",
    "code": "# main\n\nprint ''Before''\n\nemit message 42\n\nprint ''After''\n\nevent message value\n\nprint ''Event received''\nprint value\n\nend\n",
    "expected": "Before\nAfter\nEvent received\n42"
  },
  {
    "group": "Événements",
    "id": "yield",
    "title": "Suspension · yield",
    "description": "Suspend l'événement courant jusqu'à une prochaine étape de l'ordonnanceur.\n\nLes variables locales sont conservées.\n\nyield doit être utilisé directement dans un gestionnaire exécuté depuis la file d'événements.",
    "code": "# main\n\nemit task\n\nevent task\n\nset value 42\n\nprint ''Started''\n\nyield\n\nprint ''Resumed''\nprint value\n\nend\n",
    "expected": "Started\nResumed\n42"
  },
  {
    "group": "Événements",
    "id": "wait",
    "title": "Attente · wait",
    "description": "Syntaxe\n\nwait secondes\n\nSuspend le gestionnaire courant pour une durée exprimée en secondes.\n\nLe mode Real time attend effectivement la durée demandée. Le mode Simulation avance directement l'horloge virtuelle.",
    "code": "# main\n\nemit countdown\n\nevent countdown\n\nprint 3\n\nwait 1\n\nprint 2\n\nwait 1\n\nprint 1\n\nwait 1\n\nprint ''Go''\n\nend\n",
    "expected": "3\n2\n1\nGo"
  },
  {
    "group": "Événements",
    "id": "after",
    "title": "Événement différé · after",
    "description": "Syntaxe\n\nafter secondes evenement arguments\n\nProgramme une exécution unique dans le futur.\n\nL'instruction ne suspend pas le programme qui la déclenche.",
    "code": "# main\n\nafter 2 message ''Hello''\n\nprint ''Timer started''\n\nevent message text\n\nprint text\n\nend\n",
    "expected": "Timer started\nHello"
  },
  {
    "group": "Événements",
    "id": "every",
    "title": "Événement périodique · every",
    "description": "Syntaxe\n\nget identifiant every secondes evenement arguments\n\nProgramme un événement répétitif. La période doit être strictement positive.\n\nConserve son identifiant pour pouvoir l'annuler.",
    "code": "# main\n\nset count 0\n\nget timer every 0.5 tick\n\nevent tick\n\nadd self.count self.count 1\n\nprint self.count\n\nge finished self.count 5\n\nif finished\ncancel self.timer\nend\n\nend\n",
    "expected": "1\n2\n3\n4\n5"
  },
  {
    "group": "Événements",
    "id": "cancel",
    "title": "Annulation · cancel",
    "description": "Syntaxe\n\ncancel identifiant\n\nAnnule un minuteur créé avec after ou every.\n\nL'identifiant est obtenu avec get lors de la programmation du minuteur.",
    "code": "# main\n\nget timer after 2 message\n\ncancel timer\n\nprint ''Timer cancelled''\n\nevent message\n\nprint ''This should not run''\n\nend\n",
    "expected": "Timer cancelled"
  },
  {
    "group": "Événements",
    "id": "shared",
    "title": "État partagé",
    "description": "Les événements d'un même module peuvent modifier les propriétés de leur instance principale.\n\nL'exécution est coopérative. Deux gestionnaires ne s'exécutent pas simultanément dans la même VM.\n\nUne suspension permet toutefois à un autre gestionnaire de modifier l'état partagé.",
    "code": "# main\n\nset score 0\n\nemit reward 10\nemit reward 20\nemit reward 30\n\nevent reward amount\n\nadd self.score self.score amount\n\nprint self.score\n\nend\n",
    "expected": "10\n30\n60"
  },
  {
    "group": "Événements",
    "id": "chain",
    "title": "Chaînes événementielles",
    "description": "Un événement peut en déclencher un autre.\n\nLe moteur limite la profondeur des chaînes pour empêcher les émissions récursives incontrôlées.",
    "code": "# main\n\nset health 100\n\nemit damage 100\n\nevent damage amount\n\nsub self.health self.health amount\n\nle dead self.health 0\n\nif dead\nemit death\nend\n\nend\n\nevent death\n\nprint ''Death started''\n\nyield\n\nprint ''Death completed''\n\nend\n",
    "expected": "Death started\nDeath completed"
  },
  {
    "group": "Scalaires",
    "id": "math-sin",
    "title": "Sinus · math.sin",
    "description": "Sinus d’un angle exprimé en radians.\n\nExemple d’appel\n\nget result math.sin 1",
    "code": "# main\n\n(Compute the result)\nget result math.sin 1\n\n(Display the result)\nprint result\n",
    "expected": "0.841470984807897"
  },
  {
    "group": "Scalaires",
    "id": "math-cos",
    "title": "Cosinus · math.cos",
    "description": "Cosinus d’un angle exprimé en radians.\n\nExemple d’appel\n\nget result math.cos 1",
    "code": "# main\n\n(Compute the result)\nget result math.cos 1\n\n(Display the result)\nprint result\n",
    "expected": "0.54030230586814"
  },
  {
    "group": "Scalaires",
    "id": "math-tan",
    "title": "Tangente · math.tan",
    "description": "Tangente d’un angle exprimé en radians.\n\nExemple d’appel\n\nget result math.tan 1",
    "code": "# main\n\n(Compute the result)\nget result math.tan 1\n\n(Display the result)\nprint result\n",
    "expected": "1.5574077246549"
  },
  {
    "group": "Scalaires",
    "id": "math-sqrt",
    "title": "Racine carrée · math.sqrt",
    "description": "Racine carrée d’un nombre positif ou nul.\n\nExemple d’appel\n\nget result math.sqrt 9",
    "code": "# main\n\n(Compute the result)\nget result math.sqrt 9\n\n(Display the result)\nprint result\n",
    "expected": "3"
  },
  {
    "group": "Scalaires",
    "id": "math-abs",
    "title": "Valeur absolue · math.abs",
    "description": "Distance entre un nombre et zéro.\n\nExemple d’appel\n\nget result math.abs -3",
    "code": "# main\n\n(Compute the result)\nget result math.abs -3\n\n(Display the result)\nprint result\n",
    "expected": "3"
  },
  {
    "group": "Scalaires",
    "id": "math-floor",
    "title": "Arrondi inférieur · math.floor",
    "description": "Plus grand entier inférieur ou égal à la valeur.\n\nExemple d’appel\n\nget result math.floor 1.5",
    "code": "# main\n\n(Compute the result)\nget result math.floor 1.5\n\n(Display the result)\nprint result\n",
    "expected": "1"
  },
  {
    "group": "Scalaires",
    "id": "math-ceil",
    "title": "Arrondi supérieur · math.ceil",
    "description": "Plus petit entier supérieur ou égal à la valeur.\n\nExemple d’appel\n\nget result math.ceil 1.5",
    "code": "# main\n\n(Compute the result)\nget result math.ceil 1.5\n\n(Display the result)\nprint result\n",
    "expected": "2"
  },
  {
    "group": "Scalaires",
    "id": "math-round",
    "title": "Arrondi · math.round",
    "description": "Entier le plus proche. Les demi-unités sont arrondies en s’éloignant de zéro.\n\nExemple d’appel\n\nget result math.round 1.5",
    "code": "# main\n\n(Compute the result)\nget result math.round 1.5\n\n(Display the result)\nprint result\n",
    "expected": "2"
  },
  {
    "group": "Scalaires",
    "id": "math-min",
    "title": "Minimum · math.min",
    "description": "Plus petite des deux valeurs.\n\nExemple d’appel\n\nget result math.min 2 5",
    "code": "# main\n\n(Compute the result)\nget result math.min 2 5\n\n(Display the result)\nprint result\n",
    "expected": "2"
  },
  {
    "group": "Scalaires",
    "id": "math-max",
    "title": "Maximum · math.max",
    "description": "Plus grande des deux valeurs.\n\nExemple d’appel\n\nget result math.max 2 5",
    "code": "# main\n\n(Compute the result)\nget result math.max 2 5\n\n(Display the result)\nprint result\n",
    "expected": "5"
  },
  {
    "group": "Scalaires",
    "id": "math-clamp",
    "title": "Bornage · math.clamp",
    "description": "Limite une valeur entre une borne minimale et une borne maximale. Arguments dans l’ordre valeur, minimum, maximum.\n\nExemple d’appel\n\nget result math.clamp 12 0 10",
    "code": "# main\n\n(Compute the result)\nget result math.clamp 12 0 10\n\n(Display the result)\nprint result\n",
    "expected": "10"
  },
  {
    "group": "Scalaires",
    "id": "math-pow",
    "title": "Puissance · math.pow",
    "description": "Élève la première valeur à la puissance indiquée par la seconde.\n\nExemple d’appel\n\nget result math.pow 2 3",
    "code": "# main\n\n(Compute the result)\nget result math.pow 2 3\n\n(Display the result)\nprint result\n",
    "expected": "8"
  },
  {
    "group": "Scalaires",
    "id": "math-atan2",
    "title": "Angle orienté · math.atan2",
    "description": "Calcule un angle en radians à partir de y puis x.\n\nExemple d’appel\n\nget result math.atan2 1 0",
    "code": "# main\n\n(Compute the result)\nget result math.atan2 1 0\n\n(Display the result)\nprint result\n",
    "expected": "1.5707963267949"
  },
  {
    "group": "Scalaires",
    "id": "math-radians",
    "title": "Degrés vers radians · math.radians",
    "description": "Convertit un angle exprimé en degrés vers les radians.\n\nExemple d’appel\n\nget result math.radians 90",
    "code": "# main\n\n(Compute the result)\nget result math.radians 90\n\n(Display the result)\nprint result\n",
    "expected": "1.5707963267949"
  },
  {
    "group": "Scalaires",
    "id": "math-degrees",
    "title": "Radians vers degrés · math.degrees",
    "description": "Convertit un angle exprimé en radians vers les degrés.\n\nExemple d’appel\n\nget result math.degrees 1",
    "code": "# main\n\n(Compute the result)\nget result math.degrees 1\n\n(Display the result)\nprint result\n",
    "expected": "57.2957795130823"
  },
  {
    "group": "Scalaires",
    "id": "math-pi",
    "title": "Constante π · math.pi",
    "description": "Retourne la constante mathématique π.\n\nExemple d’appel\n\nget result math.pi",
    "code": "# main\n\n(Compute the result)\nget result math.pi\n\n(Display the result)\nprint result\n",
    "expected": "3.14159265358979"
  },
  {
    "group": "Scalaires",
    "id": "math-acos",
    "title": "Arc cosinus · math.acos",
    "description": "Retourne un angle en radians. La valeur appartient à [-1, 1].\n\nExemple d’appel\n\nget result math.acos 0",
    "code": "# main\n\n(Compute the result)\nget result math.acos 0\n\n(Display the result)\nprint result\n",
    "expected": "1.5707963267949"
  },
  {
    "group": "Scalaires",
    "id": "math-asin",
    "title": "Arc sinus · math.asin",
    "description": "Retourne un angle en radians. La valeur appartient à [-1, 1].\n\nExemple d’appel\n\nget result math.asin 1",
    "code": "# main\n\n(Compute the result)\nget result math.asin 1\n\n(Display the result)\nprint result\n",
    "expected": "1.5707963267949"
  },
  {
    "group": "Scalaires",
    "id": "math-atan",
    "title": "Arc tangente · math.atan",
    "description": "Retourne un angle en radians.\n\nExemple d’appel\n\nget result math.atan 1",
    "code": "# main\n\n(Compute the result)\nget result math.atan 1\n\n(Display the result)\nprint result\n",
    "expected": "0.785398163397448"
  },
  {
    "group": "Scalaires",
    "id": "math-mod",
    "title": "Reste · math.mod",
    "description": "Calcule le reste flottant de la division. Le diviseur doit être non nul.\n\nExemple d’appel\n\nget result math.mod 7 3",
    "code": "# main\n\n(Compute the result)\nget result math.mod 7 3\n\n(Display the result)\nprint result\n",
    "expected": "1"
  },
  {
    "group": "Vecteurs",
    "id": "math-vec2",
    "title": "Vecteur 2D · math.vec2",
    "description": "Construit un vecteur à partir de x et y. Sa composante z vaut zéro.\n\nExemple d’appel\n\nget result math.vec2 1 2",
    "code": "# main\n\n(Compute the result)\nget result math.vec2 1 2\n\n(Display the result)\nprint result\n",
    "expected": "1 2 0"
  },
  {
    "group": "Vecteurs",
    "id": "math-vec3",
    "title": "Vecteur 3D · math.vec3",
    "description": "Construit un vecteur à partir de x, y et z.\n\nExemple d’appel\n\nget result math.vec3 1 2 3",
    "code": "# main\n\n(Compute the result)\nget result math.vec3 1 2 3\n\n(Display the result)\nprint result\n",
    "expected": "1 2 3"
  },
  {
    "group": "Vecteurs",
    "id": "math-add",
    "title": "Addition vectorielle · math.add",
    "description": "Additionne les composantes correspondantes de deux vecteurs.\n\nExemple d’appel\n\nget result math.add a b",
    "code": "# main\n\n(Prepare input values)\nget a math.vec3 1 2 3\nget b math.vec3 0 1 0\n\n(Compute the result)\nget result math.add a b\n\n(Display the result)\nprint result\n",
    "expected": "1 3 3"
  },
  {
    "group": "Vecteurs",
    "id": "math-sub",
    "title": "Soustraction vectorielle · math.sub",
    "description": "Soustrait les composantes du second vecteur au premier.\n\nExemple d’appel\n\nget result math.sub a b",
    "code": "# main\n\n(Prepare input values)\nget a math.vec3 1 2 3\nget b math.vec3 0 1 0\n\n(Compute the result)\nget result math.sub a b\n\n(Display the result)\nprint result\n",
    "expected": "1 1 3"
  },
  {
    "group": "Vecteurs",
    "id": "math-scale",
    "title": "Multiplication scalaire · math.scale",
    "description": "Multiplie chaque composante par un nombre.\n\nExemple d’appel\n\nget result math.scale a 2",
    "code": "# main\n\n(Prepare input values)\nget a math.vec3 1 2 3\n\n(Compute the result)\nget result math.scale a 2\n\n(Display the result)\nprint result\n",
    "expected": "2 4 6"
  },
  {
    "group": "Vecteurs",
    "id": "math-multiply",
    "title": "Produit composante par composante · math.multiply",
    "description": "Multiplie les composantes correspondantes des deux vecteurs.\n\nExemple d’appel\n\nget result math.multiply a b",
    "code": "# main\n\n(Prepare input values)\nget a math.vec3 1 2 3\nget b math.vec3 0 1 0\n\n(Compute the result)\nget result math.multiply a b\n\n(Display the result)\nprint result\n",
    "expected": "0 2 0"
  },
  {
    "group": "Vecteurs",
    "id": "math-dot",
    "title": "Produit scalaire · math.dot",
    "description": "Retourne un nombre. Permet notamment de mesurer l’alignement de deux directions normalisées.\n\nExemple d’appel\n\nget result math.dot a b",
    "code": "# main\n\n(Prepare input values)\nget a math.vec3 1 2 3\nget b math.vec3 0 1 0\n\n(Compute the result)\nget result math.dot a b\n\n(Display the result)\nprint result\n",
    "expected": "2"
  },
  {
    "group": "Vecteurs",
    "id": "math-cross",
    "title": "Produit vectoriel · math.cross",
    "description": "Retourne un vecteur perpendiculaire aux deux vecteurs lorsque ceux-ci ne sont pas colinéaires.\n\nExemple d’appel\n\nget result math.cross a b",
    "code": "# main\n\n(Prepare input values)\nget a math.vec3 1 2 3\nget b math.vec3 0 1 0\n\n(Compute the result)\nget result math.cross a b\n\n(Display the result)\nprint result\n",
    "expected": "-3 0 1"
  },
  {
    "group": "Vecteurs",
    "id": "math-length",
    "title": "Longueur · math.length",
    "description": "Calcule la norme euclidienne du vecteur.\n\nExemple d’appel\n\nget result math.length a",
    "code": "# main\n\n(Prepare input values)\nget a math.vec3 1 2 3\n\n(Compute the result)\nget result math.length a\n\n(Display the result)\nprint result\n",
    "expected": "3.74165738677394"
  },
  {
    "group": "Vecteurs",
    "id": "math-normalize",
    "title": "Normalisation · math.normalize",
    "description": "Retourne un vecteur de longueur un. Le vecteur initial doit être non nul.\n\nExemple d’appel\n\nget result math.normalize a",
    "code": "# main\n\n(Prepare input values)\nget a math.vec3 1 2 3\n\n(Compute the result)\nget result math.normalize a\n\n(Display the result)\nprint result\n",
    "expected": "0.2672612 0.5345225 0.8017837"
  },
  {
    "group": "Vecteurs",
    "id": "math-distance",
    "title": "Distance · math.distance",
    "description": "Distance euclidienne entre deux points.\n\nExemple d’appel\n\nget result math.distance a b",
    "code": "# main\n\n(Prepare input values)\nget a math.vec3 1 2 3\nget b math.vec3 0 1 0\n\n(Compute the result)\nget result math.distance a b\n\n(Display the result)\nprint result\n",
    "expected": "3.3166247903554"
  },
  {
    "group": "Vecteurs",
    "id": "math-lerp",
    "title": "Interpolation linéaire · math.lerp",
    "description": "Interpole entre deux vecteurs. Un facteur de zéro représente le départ et un facteur de un représente l’arrivée.\n\nExemple d’appel\n\nget result math.lerp a b 0.25",
    "code": "# main\n\n(Prepare input values)\nget a math.vec3 1 2 3\nget b math.vec3 0 1 0\n\n(Compute the result)\nget result math.lerp a b 0.25\n\n(Display the result)\nprint result\n",
    "expected": "0.75 1.75 2.25"
  },
  {
    "group": "Vecteurs",
    "id": "math-component",
    "title": "Lecture de composante · math.component",
    "description": "Retourne une composante du vecteur. Les indices 0, 1 et 2 correspondent à x, y et z.\n\nExemple d’appel\n\nget result math.component a 1",
    "code": "# main\n\n(Prepare input values)\nget a math.vec3 1 2 3\n\n(Compute the result)\nget result math.component a 1\n\n(Display the result)\nprint result\n",
    "expected": "2"
  },
  {
    "group": "Vecteurs",
    "id": "math-reflect",
    "title": "Réflexion · math.reflect",
    "description": "Réfléchit une direction par rapport à une normale non nulle.\n\nExemple d’appel\n\nget result math.reflect a b",
    "code": "# main\n\n(Prepare input values)\nget a math.vec3 1 2 3\nget b math.vec3 0 1 0\n\n(Compute the result)\nget result math.reflect a b\n\n(Display the result)\nprint result\n",
    "expected": "1 -2 3"
  },
  {
    "group": "Rotations",
    "id": "math-quat",
    "title": "Quaternion · math.quat",
    "description": "Construit un quaternion avec les composantes x, y, z et w. Le quaternion 0 0 0 1 représente la rotation identité.\n\nExemple d’appel\n\nget result math.quat 0 0 0 1",
    "code": "# main\n\n(Compute the result)\nget result math.quat 0 0 0 1\n\n(Display the result)\nprint result\n",
    "expected": "0 0 0 1"
  },
  {
    "group": "Rotations",
    "id": "math-euler",
    "title": "Angles d’Euler · math.euler",
    "description": "Construit un quaternion à partir des rotations x, y et z exprimées en radians.\n\nExemple d’appel\n\nget result math.euler 0 0 1.57",
    "code": "# main\n\n(Compute the result)\nget result math.euler 0 0 1.57\n\n(Display the result)\nprint result\n",
    "expected": "0 0 0.7068252 0.7073883"
  },
  {
    "group": "Rotations",
    "id": "math-toEuler",
    "title": "Conversion vers Euler · math.toEuler",
    "description": "Convertit un quaternion en un vecteur contenant trois angles en radians. Plusieurs représentations peuvent décrire une même orientation.\n\nExemple d’appel\n\nget result math.toEuler q",
    "code": "# main\n\n(Prepare input values)\nget q math.euler 0 0 1.57\n\n(Compute the result)\nget result math.toEuler q\n\n(Display the result)\nprint result\n",
    "expected": "0 0 1.57"
  },
  {
    "group": "Rotations",
    "id": "math-quatMul",
    "title": "Composition de rotations · math.quatMul",
    "description": "Multiplie deux quaternions. L’ordre de multiplication influence le résultat.\n\nExemple d’appel\n\nget result math.quatMul q r",
    "code": "# main\n\n(Prepare input values)\nget q math.euler 0 0 1.57\nget r math.quat 0 0 0 1\n\n(Compute the result)\nget result math.quatMul q r\n\n(Display the result)\nprint result\n",
    "expected": "0 0 0.7068252 0.7073883"
  },
  {
    "group": "Rotations",
    "id": "math-quatNormalize",
    "title": "Normalisation du quaternion · math.quatNormalize",
    "description": "Ramène la norme d’un quaternion non nul à un.\n\nExemple d’appel\n\nget result math.quatNormalize q",
    "code": "# main\n\n(Prepare input values)\nget q math.euler 0 0 1.57\n\n(Compute the result)\nget result math.quatNormalize q\n\n(Display the result)\nprint result\n",
    "expected": "0 0 0.7068252 0.7073883"
  },
  {
    "group": "Rotations",
    "id": "math-quatInverse",
    "title": "Rotation inverse · math.quatInverse",
    "description": "Calcule le quaternion inverse.\n\nExemple d’appel\n\nget result math.quatInverse q",
    "code": "# main\n\n(Prepare input values)\nget q math.euler 0 0 1.57\n\n(Compute the result)\nget result math.quatInverse q\n\n(Display the result)\nprint result\n",
    "expected": "-0 -0 -0.7068252 0.7073883"
  },
  {
    "group": "Rotations",
    "id": "math-rotate",
    "title": "Rotation d’un vecteur · math.rotate",
    "description": "Applique la rotation du quaternion au vecteur fourni.\n\nExemple d’appel\n\nget result math.rotate q a",
    "code": "# main\n\n(Prepare input values)\nget q math.euler 0 0 1.57\nget a math.vec3 1 2 3\n\n(Compute the result)\nget result math.rotate q a\n\n(Display the result)\nprint result\n",
    "expected": "-1.999203 1.001592 3"
  },
  {
    "group": "Rotations",
    "id": "math-slerp",
    "title": "Interpolation sphérique · math.slerp",
    "description": "Interpole deux orientations avec un facteur généralement compris entre zéro et un.\n\nExemple d’appel\n\nget result math.slerp q r 0.5",
    "code": "# main\n\n(Prepare input values)\nget q math.euler 0 0 1.57\nget r math.quat 0 0 0 1\n\n(Compute the result)\nget result math.slerp q r 0.5\n\n(Display the result)\nprint result\n",
    "expected": "0 0 0.3824995 0.9239557"
  },
  {
    "group": "Rotations",
    "id": "math-axisAngle",
    "title": "Axe et angle · math.axisAngle",
    "description": "Construit une rotation à partir d’un axe non nul et d’un angle en radians.\n\nExemple d’appel\n\nget result math.axisAngle b 1",
    "code": "# main\n\n(Prepare input values)\nget b math.vec3 0 1 0\n\n(Compute the result)\nget result math.axisAngle b 1\n\n(Display the result)\nprint result\n",
    "expected": "0 0.4794255 0 0.8775826"
  },
  {
    "group": "Rotations",
    "id": "math-quatElement",
    "title": "Composante de quaternion · math.quatElement",
    "description": "Les indices 0, 1, 2 et 3 correspondent à x, y, z et w.\n\nExemple d’appel\n\nget result math.quatElement q 3",
    "code": "# main\n\n(Prepare input values)\nget q math.euler 0 0 1.57\n\n(Compute the result)\nget result math.quatElement q 3\n\n(Display the result)\nprint result\n",
    "expected": "0.707388281822205"
  },
  {
    "group": "Matrices",
    "id": "math-identity",
    "title": "Matrice identité · math.identity",
    "description": "Construit une matrice 4 × 4 identité.\n\nExemple d’appel\n\nget result math.identity",
    "code": "# main\n\n(Compute the result)\nget result math.identity\n\n(Display the result)\nprint result\n",
    "expected": "1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1"
  },
  {
    "group": "Matrices",
    "id": "math-matrix",
    "title": "Matrice personnalisée · math.matrix",
    "description": "Construit une matrice à partir de seize nombres rangés par colonnes. Cet exemple représente une translation de 4, 5 et 6.\n\nExemple d’appel\n\nget result math.matrix 1 0 0 0 0 1 0 0 0 0 1 0 4 5 6 1",
    "code": "# main\n\n(Compute the result)\nget result math.matrix 1 0 0 0 0 1 0 0 0 0 1 0 4 5 6 1\n\n(Display the result)\nprint result\n",
    "expected": "1 0 0 0 0 1 0 0 0 0 1 0 4 5 6 1"
  },
  {
    "group": "Matrices",
    "id": "math-translation",
    "title": "Translation · math.translation",
    "description": "Construit une matrice de translation à partir d’un vecteur.\n\nExemple d’appel\n\nget result math.translation a",
    "code": "# main\n\n(Prepare input values)\nget a math.vec3 1 2 3\n\n(Compute the result)\nget result math.translation a\n\n(Display the result)\nprint result\n",
    "expected": "1 0 0 0 0 1 0 0 0 0 1 0 1 2 3 1"
  },
  {
    "group": "Matrices",
    "id": "math-rotation",
    "title": "Rotation · math.rotation",
    "description": "Construit une matrice de rotation à partir d’un quaternion.\n\nExemple d’appel\n\nget result math.rotation q",
    "code": "# main\n\n(Prepare input values)\nget q math.euler 0 0 1.57\n\n(Compute the result)\nget result math.rotation q\n\n(Display the result)\nprint result\n",
    "expected": "0.0007962825 0.9999997 0 0 -0.9999997 0.0007962825 0 0 0 0 1 0 0 0 0 1"
  },
  {
    "group": "Matrices",
    "id": "math-scaling",
    "title": "Échelle · math.scaling",
    "description": "Construit une matrice d’échelle avec les facteurs x, y et z.\n\nExemple d’appel\n\nget result math.scaling a",
    "code": "# main\n\n(Prepare input values)\nget a math.vec3 1 2 3\n\n(Compute the result)\nget result math.scaling a\n\n(Display the result)\nprint result\n",
    "expected": "1 0 0 0 0 2 0 0 0 0 3 0 0 0 0 1"
  },
  {
    "group": "Matrices",
    "id": "math-trs",
    "title": "Transformation TRS · math.trs",
    "description": "Construit une matrice Translation × Rotation × Échelle. Les arguments sont une position, un quaternion et un vecteur d’échelle.\n\nExemple d’appel\n\nget result math.trs a q a",
    "code": "# main\n\n(Prepare input values)\nget a math.vec3 1 2 3\nget q math.euler 0 0 1.57\n\n(Compute the result)\nget result math.trs a q a\n\n(Display the result)\nprint result\n",
    "expected": "0.0007962825 0.9999997 0 0 -1.999999 0.001592565 0 0 0 0 3 0 1 2 3 1"
  },
  {
    "group": "Matrices",
    "id": "math-mul",
    "title": "Multiplication matricielle · math.mul",
    "description": "Calcule le produit de deux matrices. Pour composer une hiérarchie, utilise parent × enfant.\n\nExemple d’appel\n\nget result math.mul m t",
    "code": "# main\n\n(Prepare input values)\nget a math.vec3 1 2 3\nget m math.translation a\nget t math.scaling a\n\n(Compute the result)\nget result math.mul m t\n\n(Display the result)\nprint result\n",
    "expected": "1 0 0 0 0 2 0 0 0 0 3 0 1 2 3 1"
  },
  {
    "group": "Matrices",
    "id": "math-transform",
    "title": "Transformation de point · math.transform",
    "description": "Transforme un point en tenant compte de la translation.\n\nExemple d’appel\n\nget result math.transform m a",
    "code": "# main\n\n(Prepare input values)\nget a math.vec3 1 2 3\nget m math.translation a\n\n(Compute the result)\nget result math.transform m a\n\n(Display the result)\nprint result\n",
    "expected": "2 4 6"
  },
  {
    "group": "Matrices",
    "id": "math-direction",
    "title": "Transformation de direction · math.direction",
    "description": "Transforme une direction sans appliquer la translation.\n\nExemple d’appel\n\nget result math.direction m a",
    "code": "# main\n\n(Prepare input values)\nget a math.vec3 1 2 3\nget m math.translation a\n\n(Compute the result)\nget result math.direction m a\n\n(Display the result)\nprint result\n",
    "expected": "1 2 3"
  },
  {
    "group": "Matrices",
    "id": "math-inverse",
    "title": "Matrice inverse · math.inverse",
    "description": "Calcule la matrice inverse. La matrice doit être inversible.\n\nExemple d’appel\n\nget result math.inverse m",
    "code": "# main\n\n(Prepare input values)\nget a math.vec3 1 2 3\nget m math.translation a\n\n(Compute the result)\nget result math.inverse m\n\n(Display the result)\nprint result\n",
    "expected": "1 0 0 0 0 1 0 0 0 0 1 0 -1 -2 -3 1"
  },
  {
    "group": "Matrices",
    "id": "math-transpose",
    "title": "Transposition · math.transpose",
    "description": "Échange les lignes et les colonnes de la matrice.\n\nExemple d’appel\n\nget result math.transpose m",
    "code": "# main\n\n(Prepare input values)\nget a math.vec3 1 2 3\nget m math.translation a\n\n(Compute the result)\nget result math.transpose m\n\n(Display the result)\nprint result\n",
    "expected": "1 0 0 1 0 1 0 2 0 0 1 3 0 0 0 1"
  },
  {
    "group": "Matrices",
    "id": "math-element",
    "title": "Lecture de matrice · math.element",
    "description": "Retourne un élément en indiquant sa ligne puis sa colonne. Les indices commencent à zéro.\n\nExemple d’appel\n\nget result math.element m 0 3",
    "code": "# main\n\n(Prepare input values)\nget a math.vec3 1 2 3\nget m math.translation a\n\n(Compute the result)\nget result math.element m 0 3\n\n(Display the result)\nprint result\n",
    "expected": "1"
  },
  {
    "group": "Matrices",
    "id": "math-transform2D",
    "title": "Transformation 2D · math.transform2D",
    "description": "Construit une matrice avec les arguments x, y, angle en radians, échelle x et échelle y.\n\nExemple d’appel\n\nget result math.transform2D 4 5 1 2 2",
    "code": "# main\n\n(Compute the result)\nget result math.transform2D 4 5 1 2 2\n\n(Display the result)\nprint result\n",
    "expected": "1.080605 1.682942 0 0 -1.682942 1.080605 0 0 0 0 1 0 4 5 0 1"
  },
  {
    "group": "Projections",
    "id": "math-perspective",
    "title": "Perspective · math.perspective",
    "description": "Construit une projection perspective. Arguments dans l’ordre champ vertical en radians, rapport largeur/hauteur, plan proche et plan éloigné.\n\nExemple d’appel\n\nget result math.perspective 1 1.6 0.1 100",
    "code": "# main\n\n(Compute the result)\nget result math.perspective 1 1.6 0.1 100\n\n(Display the result)\nprint result\n",
    "expected": "1.144055 0 0 0 0 1.830488 0 0 0 0 -1.002002 -1 0 0 -0.2002002 0"
  },
  {
    "group": "Projections",
    "id": "math-ortho",
    "title": "Projection orthographique · math.ortho",
    "description": "Arguments dans l’ordre gauche, droite, bas, haut, plan proche et plan éloigné.\n\nExemple d’appel\n\nget result math.ortho -5 5 -3 3 0.1 100",
    "code": "# main\n\n(Compute the result)\nget result math.ortho -5 5 -3 3 0.1 100\n\n(Display the result)\nprint result\n",
    "expected": "0.2 0 0 0 0 0.3333333 0 0 0 0 -0.02002002 0 -0 -0 -1.002002 1"
  },
  {
    "group": "Projections",
    "id": "math-lookAt",
    "title": "Matrice de vue · math.lookAt",
    "description": "Construit une vue à partir de la position de la caméra, de la cible et de la direction verticale.\n\nExemple d’appel\n\nget result math.lookAt c a b",
    "code": "# main\n\n(Prepare input values)\nget c math.vec3 1 2 -5\nget a math.vec3 1 2 3\nget b math.vec3 0 1 0\n\n(Compute the result)\nget result math.lookAt c a b\n\n(Display the result)\nprint result\n",
    "expected": "-1 0 0 0 0 1 0 0 0 0 -1 0 1 -2 -5 1"
  },
  {
    "group": "Projections",
    "id": "math-project",
    "title": "Projection d’un point · math.project",
    "description": "Applique la matrice puis effectue la division homogène. Le résultat est exprimé en coordonnées normalisées.\n\nExemple d’appel\n\nget result math.project p c",
    "code": "# main\n\n(Prepare input values)\nget p math.perspective 1 1.6 0.1 100\nget c math.vec3 1 2 -5\n\n(Compute the result)\nget result math.project p c\n\n(Display the result)\nprint result\n",
    "expected": "0.228811 0.7321951 0.961962"
  },
  {
    "group": "Exemples pratiques",
    "id": "hierarchy",
    "title": "Hiérarchie de transformations",
    "description": "Une transformation enfant est exprimée dans le repère de son parent.\n\nLa multiplication de la matrice du parent par celle de l'enfant permet de calculer sa transformation mondiale.\n\nDans cet exemple, le parent est positionné en x = 10 avec une échelle de 2. Son enfant est placé localement en x = 3. Sa position mondiale vaut donc 16.",
    "code": "# main\n\n(Create the parent transform)\nget parent math.transform2D 10 0 0 2 2\n\n(Create the local child transform)\nget child math.transform2D 3 0 0 1 1\n\n(Compute the world transform)\nget world math.mul parent child\n\nget origin math.vec2 0 0\n\nget point math.transform world origin\n\nprint point\n",
    "expected": "16 0 0"
  },
  {
    "group": "Exemples pratiques",
    "id": "movement",
    "title": "Déplacement indépendant du framerate",
    "description": "Un déplacement peut être calculé à partir d'une vitesse, d'une direction et du temps écoulé depuis la dernière mise à jour.\n\nIci, delta représente une durée en secondes normalement fournie par le moteur de jeu.",
    "code": "# main\n\nget position math.vec3 0 0 0\nget direction math.vec3 1 0 0\n\nset speed 5\nset delta 0.016\n\n(Compute distance for one frame)\nmul distance speed delta\n\n(Compute displacement)\nget movement math.scale direction distance\n\n(Update position)\nget position math.add position movement\n\nprint position\n",
    "expected": "0.08 0 0"
  },
  {
    "group": "Exemples pratiques",
    "id": "rotation",
    "title": "Rotation de 90 degrés",
    "description": "Convertit un angle en radians, construit une rotation autour de l'axe vertical puis applique cette rotation à une direction.\n\nLes petites erreurs proches de zéro proviennent de la précision des nombres flottants.",
    "code": "# main\n\nget axis math.vec3 0 1 0\nget direction math.vec3 1 0 0\n\nget angle math.radians 90\n\nget rotation math.axisAngle axis angle\n\nget result math.rotate rotation direction\n\nprint result\n",
    "expected": "3.422854e-08 0 -0.9999999"
  },
  {
    "group": "Exemples pratiques",
    "id": "character",
    "title": "Personnage et combat",
    "description": "Cet exemple associe une classe, un constructeur, des méthodes, des propriétés, des conditions et un événement différé.",
    "code": "# main\n\nnew player Character ''John'' 100\n\nemit attack 30\nafter 1 attack 80\n\nevent attack amount\n\nset target self.player\ntarget.damage amount\n\nend\n\n# Character\n\nset name null\nset health 0\nset alive true\n\nfunction new name health\n\nset self.name name\nset self.health health\n\nend\n\nfunction damage amount\n\nif self.alive\n\nsub self.health self.health amount\n\nle dead self.health 0\n\nif dead\n\nset self.health 0\nset self.alive false\n\nprint ''Game over''\n\nelse\n\nprint self.health\n\nend\n\nend\n\nend\n",
    "expected": "70\nGame over"
  },
  {
    "group": "Intégration",
    "id": "host",
    "title": "API externes",
    "description": "Une application intégrant Flow peut enregistrer des fonctions externes avant la compilation.\n\nLa syntaxe d'un appel externe est identique à celle d'un appel qualifié.\n\nExemple dans une application disposant de cette API\n\nget model engine.createModel ''character''\n\nengine.move model 1 0 0\n\nLe playground standard ne possède aucune API propre à un moteur de jeu.\n\nL'exemple exécutable simule un calcul externe avec une fonction Flow.",
    "code": "# main\n\nget result calculateDamage 40 0.25\n\nprint result\n\nfunction calculateDamage amount resistance\n\nsub factor 1 resistance\n\nmul result amount factor\n\nreturn result\n\nend\n",
    "expected": "30"
  },
  {
    "group": "Intégration",
    "id": "lifecycle",
    "title": "Cycle de vie de la VM",
    "description": "L'application hôte contrôle le cycle de vie du programme.\n\nbuild compile le texte source.\nbytes exporte le bytecode.\nload charge du bytecode.\nstart démarre le programme.\ncall appelle une fonction de main.\npump avance l'ordonnanceur.\nnext indique le délai avant la prochaine reprise.\npending indique le nombre de tâches en attente.\nclose libère la VM.\n\nUne application peut ainsi envoyer des événements de physique, de clavier ou de scène.\n\nL'exemple simule trois mises à jour successives.",
    "code": "# main\n\nset position 0\nset speed 5\n\nupdate 0.016\nupdate 0.016\nupdate 0.016\n\nprint position\n\nfunction update delta\n\nmul distance self.speed delta\n\nadd self.position self.position distance\n\nend\n",
    "expected": "0.24"
  },
  {
    "group": "Référence",
    "id": "limits",
    "title": "Limites et sécurité",
    "description": "La machine virtuelle applique plusieurs budgets configurables par l'application hôte.\n\nLes valeurs suivantes correspondent à la configuration JavaScript par défaut du playground.\n\nMémoire de VM : 2 Mio\nSource : 65 536 octets\nBytecode : 131 072 octets\nInstructions compilées : 2 048\nClasses : 64\nInstances : 128\nProfondeur d'appel : 32\nProfondeur de blocs : 32\nBudget d'instructions : 100 000\nSortie par exécution : 8 192 octets\n\nLe moteur possède également des limites structurelles, notamment 16 arguments par appel.\n\nUn vecteur, un quaternion ou une matrice représente un seul argument.\n\nLes limites du playground peuvent différer de celles d'une application intégrant Flow.",
    "code": "# main\n\n(Create a bounded loop)\nset count 0\n\nlt running count 10\n\nwhile running\n\nadd count count 1\n\nlt running count 10\n\nend\n\nprint count\n",
    "expected": "10"
  },
  {
    "group": "Référence",
    "id": "errors",
    "title": "Erreurs courantes",
    "description": "Les erreurs de compilation ou d'exécution apparaissent dans la console.\n\nLes causes fréquentes sont les variables inconnues, les arguments incorrects, les blocs non fermés, les divisions par zéro et les dépassements de budget.\n\nPour observer une erreur, remplace la valeur de divisor par zéro.",
    "code": "# main\n\nset value 100\nset divisor 5\n\ndiv result value divisor\n\nprint result\n",
    "expected": "20"
  }
]
