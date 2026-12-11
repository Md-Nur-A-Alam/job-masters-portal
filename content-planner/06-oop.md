# oop | Object Oriented Programming | 3
>> topics:oop
>> bank:programming

@1 Classes, objects and constructors
! OOP vs structured programming :: procedural vs object-oriented; advantages of OOP; OOP languages (C++, Java, Python)
> learn:oop/what-is-oop-oop-vs-structured-programming
? [w] Differentiate procedural (structured) and object-oriented programming.
? [w] What are the advantages of OOP?
? [v] Is C++ a pure object-oriented language? Why or why not?
! Class and object :: class definition; object creation; members; memory for objects; class vs structure (C++); this pointer
> learn:oop/object-class-constructor-destructor
? [w] Differentiate class and object with a real-life example.
? [w] Differentiate class and structure in C++.
? [w] What is the this pointer? When is it needed?
! Four pillars of OOP :: encapsulation, abstraction, inheritance, polymorphism with examples; data hiding
> learn:oop/four-pillars-of-oop-viva
? [w] Explain the four pillars of OOP with a real-life example of each.
? [w] Differentiate encapsulation and abstraction.
? [v] What is data hiding and how is it achieved?
! Constructors and destructors :: default, parameterised, copy constructor; constructor overloading; initialiser list; destructor; order of calls; shallow vs deep copy
> learn:oop/types-of-constructors
? [w] What is a constructor? List its characteristics. Can a constructor be virtual or private?
? [w] Explain the types of constructors with code.
? [w] When is a copy constructor called? Differentiate shallow copy and deep copy.
? [c] Show the order of constructor and destructor calls for a derived class object.
! Access specifiers and static members :: public, private, protected; UML visibility signs; static data member and static function; const member functions
> learn:oop/access-modifiers-with-uml-signs
? [w] Explain public, private and protected access with their effect in inheritance.
? [w] What is a static data member? Write a class that counts how many objects are created.
? [q] UML signs for public, private and protected? (+, −, #)

@2 Overloading, inheritance and polymorphism
! Function overloading and default arguments :: rules of overloading; ambiguity; default arguments; inline functions
> learn:oop/function-overloading-default-arguments
? [w] What is function overloading? Can functions be overloaded by return type alone?
? [w] What is an inline function? When should it not be used?
! Operator overloading :: syntax; unary and binary operator overloading; overloading with friend function; operators that cannot be overloaded
> learn:oop/operator-overloading
? [c] Overload the + operator to add two Complex objects.
? [c] Overload the ++ operator (prefix and postfix) for a Counter class.
? [q] Name operators that cannot be overloaded in C++. (::, ., .*, ?:, sizeof)
! Friend function and friend class :: definition; properties; when to use; does it break encapsulation?
> learn:oop/friend-function
? [w] What is a friend function? List its characteristics.
? [c] Write a friend function that finds the larger value of private members of two different classes.
! Inheritance :: single, multiple, multilevel, hierarchical, hybrid; base and derived class; visibility modes; diamond problem; virtual base class; constructor order
> learn:oop/inheritance-types
> learn:oop/diamond-problem-with-class-diagram
? [w] Explain the types of inheritance with diagrams.
? [w] What is the diamond problem? How does a virtual base class solve it?
? [w] Why does Java not support multiple inheritance with classes?
! Polymorphism, virtual functions and abstract classes :: compile-time vs run-time polymorphism; overloading vs overriding; virtual function; vtable; pure virtual function; abstract class; interface
> learn:oop/virtual-function-pure-virtual-function
> learn:oop/abstraction-interface
? [w] Differentiate compile-time and run-time polymorphism.
? [w] Differentiate function overloading and function overriding.
? [w] What is a virtual function? How does late binding work (vtable)?
? [w] What is a pure virtual function and an abstract class?
? [w] Differentiate abstract class and interface (Java).
+ Namespaces and scope resolution :: namespace; using; scope resolution operator uses
> learn:oop/namespace-scope-resolution
? [w] List the uses of the scope resolution operator (::) in C++.

@3 Templates, exceptions and Java essentials
+ Templates and generic programming :: function template; class template; STL basics (vector, map, stack)
> learn:oop/templates-generic-programming
? [c] Write a function template to find the maximum of two values.
? [w] What is the STL? Name its three components.
+ Exception handling :: try, catch, throw; multiple catch; finally (Java); checked vs unchecked exceptions; custom exception
> learn:oop/exception-handling
? [w] What is exception handling? Write an example that handles division by zero.
? [w] Differentiate checked and unchecked exceptions in Java.
? [w] Differentiate final, finally and finalize in Java.
! Java essentials for viva :: JDK, JRE, JVM; platform independence; bytecode; garbage collection; String vs StringBuilder; == vs equals(); static and final keywords; super keyword; wrapper classes
> learn:oop/super-class-special-operators
? [w] Differentiate JDK, JRE and JVM.
? [w] Why is Java platform independent?
? [w] Why are String objects immutable in Java? Differentiate String, StringBuilder and StringBuffer.
? [w] Differentiate == and equals() in Java.
? [w] What is garbage collection?
+ Objects and pointers :: pointer to object; array of objects; dynamic objects with new/delete
> learn:oop/objects-pointers
? [c] Create an array of objects dynamically and delete it correctly.
~ UML class diagram and design principles :: class diagram notation; association, aggregation, composition; SOLID principles; common design patterns (Singleton, Factory)
> learn:oop/class-diagram-basics
? [w] Differentiate association, aggregation and composition with UML notation.
? [w] Explain the SOLID principles briefly.
? [c] Write a Singleton class.
